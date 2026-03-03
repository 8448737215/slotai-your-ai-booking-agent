import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.97.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const OPENROUTER_API_KEY = Deno.env.get("OPENROUTER_API_KEY")!;
const OPENAI_API_KEY = Deno.env.get("OPENAI_API_KEY")!;
const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

const OPENROUTER_URL = "https://openrouter.ai/api/v1/chat/completions";
const MODEL = "arcee-ai/trinity-large-preview:free";
const MAX_ITERATIONS = 5;

// ── TOOL IMPLEMENTATIONS ──────────────────────────────

async function checkAvailability(admin: any, businessId: string, date: string, time: string) {
  try {
    const timeWithSec = time.length === 5 ? time + ":00" : time;
    const { data: existing } = await admin
      .from("appointments")
      .select("id")
      .eq("business_id", businessId)
      .eq("appointment_date", date)
      .eq("appointment_time", timeWithSec)
      .eq("status", "confirmed");

    const { data: blocked } = await admin
      .from("blocked_slots")
      .select("id")
      .eq("business_id", businessId)
      .eq("slot_date", date)
      .eq("slot_time", timeWithSec);

    const isAvailable = (!existing || existing.length === 0) && (!blocked || blocked.length === 0);

    if (isAvailable) {
      return { available: true, date, time, message: `Slot at ${time} on ${date} is available.` };
    }

    // Find alternatives
    const { data: dayBookings } = await admin.from("appointments").select("appointment_time").eq("business_id", businessId).eq("appointment_date", date).eq("status", "confirmed");
    const { data: dayBlocked } = await admin.from("blocked_slots").select("slot_time").eq("business_id", businessId).eq("slot_date", date);
    const taken = new Set([
      ...(dayBookings || []).map((b: any) => b.appointment_time?.slice(0, 5)),
      ...(dayBlocked || []).map((b: any) => b.slot_time?.slice(0, 5)),
    ]);
    const allSlots = ["09:00", "09:30", "10:00", "10:30", "11:00", "11:30", "12:00", "14:00", "14:30", "15:00", "15:30", "16:00", "16:30", "17:00", "17:30", "18:00"];
    const alternatives = allSlots.filter((s) => !taken.has(s)).slice(0, 5);

    return {
      available: false, date, time,
      message: `Slot at ${time} on ${date} is taken.`,
      alternatives: alternatives.length > 0 ? alternatives.join(", ") : "No slots available that day.",
    };
  } catch (e: any) {
    return { available: false, error: e.message };
  }
}

async function createBooking(admin: any, businessId: string, chatbotId: string, sessionId: string | null, args: any) {
  try {
    const { data, error } = await admin.from("appointments").insert({
      business_id: businessId,
      chatbot_id: chatbotId,
      session_id: sessionId || null,
      customer_name: args.customer_name,
      customer_phone: args.customer_phone,
      service_name: args.service,
      appointment_date: args.date,
      appointment_time: args.time,
      notes: args.notes || null,
      status: "confirmed",
      source: "chat",
    }).select().single();

    if (error) throw error;
    return {
      success: true,
      booking_id: data.id,
      message: `Booking confirmed! ${args.customer_name} booked for ${args.service} on ${args.date} at ${args.time}.`,
    };
  } catch (e: any) {
    return { success: false, error: e.message };
  }
}

async function getBookings(admin: any, businessId: string, phone: string) {
  try {
    const { data } = await admin.from("appointments").select("*").eq("business_id", businessId).eq("customer_phone", phone).eq("status", "confirmed").order("appointment_date", { ascending: true }).limit(5);
    if (!data || data.length === 0) return { found: false, message: `No bookings found for ${phone}` };
    return {
      found: true,
      bookings: data.map((b: any) => ({ service: b.service_name, date: b.appointment_date, time: b.appointment_time, status: b.status })),
    };
  } catch (e: any) {
    return { found: false, error: e.message };
  }
}

// ── EMBEDDING (RAG) ──────────────────────────────────

async function embedText(text: string): Promise<number[]> {
  const res = await fetch("https://api.openai.com/v1/embeddings", {
    method: "POST",
    headers: { Authorization: `Bearer ${OPENAI_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({ model: "text-embedding-3-small", input: text }),
  });
  const data = await res.json();
  return data.data?.[0]?.embedding || [];
}

// ── PARSE ACTION BLOCKS FROM AI TEXT ─────────────────

function extractAction(text: string): { action: string; params: any; cleanText: string } | null {
  // Look for ```action ... ``` or [ACTION] ... [/ACTION] or JSON blocks
  const patterns = [
    /```(?:json|action)?\s*\n?\s*(\{[\s\S]*?\})\s*\n?\s*```/i,
    /\[ACTION\]\s*(\{[\s\S]*?\})\s*\[\/ACTION\]/i,
    /ACTION:\s*(\{[\s\S]*?\})/i,
  ];

  for (const pattern of patterns) {
    const match = text.match(pattern);
    if (match) {
      try {
        const parsed = JSON.parse(match[1]);
        if (parsed.action) {
          const cleanText = text.replace(match[0], "").trim();
          return { action: parsed.action, params: parsed, cleanText };
        }
      } catch { }
    }
  }
  return null;
}

// ── MAIN HANDLER ──────────────────────────────────────

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const { chatbot_id, messages, session_id, source_url } = await req.json();

    if (!chatbot_id || !messages?.length) {
      return new Response(JSON.stringify({ error: "chatbot_id and messages required" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const admin = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

    // 1. Get chatbot config
    const { data: chatbot } = await admin.from("chatbots").select("system_prompt, business_id").eq("id", chatbot_id).single();
    if (!chatbot) throw new Error("Chatbot not found");

    // 2. RAG context
    const lastUserMsg = [...messages].reverse().find((m: any) => m.role === "user")?.content || "";
    let context = "";
    try {
      const embedding = await embedText(lastUserMsg);
      if (embedding.length > 0) {
        const { data: docs } = await admin.rpc("match_documents", {
          query_embedding: JSON.stringify(embedding),
          chatbot_id_param: chatbot_id,
          match_count: 5,
          match_threshold: 0.4,
        });
        if (docs?.length) {
          context = "\n\nRelevant knowledge from website:\n" + docs.map((d: any) => d.content).join("\n---\n");
        }
      }
    } catch (e) { console.error("RAG failed:", e); }

    const todayStr = new Date().toISOString().split("T")[0];
    const tomorrow = new Date(Date.now() + 86400000).toISOString().split("T")[0];

    // 3. System prompt with booking instructions
    const systemPrompt = (chatbot.system_prompt || "You are a helpful AI assistant.") + context + `

## BOOKING CAPABILITIES
You can help customers book appointments. When a customer wants to book, you MUST collect ALL of these details through conversation:
1. **Service** they want
2. **Date** (convert "tomorrow" to ${tomorrow}, "today" to ${todayStr})
3. **Time** (use 24h format like 15:00 for 3 PM)
4. **Customer name**
5. **Phone number**

IMPORTANT RULES:
- Collect ALL 5 details before proceeding. Ask for missing ones conversationally.
- Once you have ALL details, output an action block to check availability:

\`\`\`action
{"action": "check_availability", "date": "YYYY-MM-DD", "time": "HH:MM", "service": "service name"}
\`\`\`

- If availability check returns available, immediately output:

\`\`\`action
{"action": "create_booking", "customer_name": "Name", "customer_phone": "Phone", "service": "Service", "date": "YYYY-MM-DD", "time": "HH:MM"}
\`\`\`

- If user asks about existing bookings, ask for their phone and output:

\`\`\`action
{"action": "get_bookings", "phone": "phone number"}
\`\`\`

- NEVER make up availability. Always use the action blocks.
- After a booking is confirmed, share ALL details: name, service, date, time, and a confirmation message.
- Today is ${todayStr}. Tomorrow is ${tomorrow}.`;

    // 4. Agentic loop
    const allMessages: any[] = [{ role: "system", content: systemPrompt }, ...messages];
    let finalReply = "";
    let iterations = 0;

    while (iterations < MAX_ITERATIONS) {
      iterations++;
      console.log(`[Chat] Iteration ${iterations}`);

      const res = await fetch(OPENROUTER_URL, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${OPENROUTER_API_KEY}`,
          "Content-Type": "application/json",
          "X-Title": "SlotAI",
        },
        body: JSON.stringify({
          model: MODEL,
          messages: allMessages,
          stream: false,
          temperature: 0.7,
          max_tokens: 800,
        }),
      });

      if (!res.ok) {
        const errText = await res.text();
        console.error(`[Chat] AI failed (${res.status}): ${errText}`);
        throw new Error("AI model unavailable");
      }

      const data = await res.json();
      const aiText = data.choices?.[0]?.message?.content || "";
      console.log(`[Chat] AI response: ${aiText.slice(0, 200)}`);

      // Check for action blocks in the AI's response
      const actionResult = extractAction(aiText);

      if (!actionResult) {
        // No action block → final text response
        finalReply = aiText;
        break;
      }

      // Execute the action
      const { action, params, cleanText } = actionResult;
      console.log(`[Chat] Executing action: ${action}`, params);

      let toolResult: any;

      if (action === "check_availability") {
        toolResult = await checkAvailability(admin, chatbot.business_id, params.date, params.time);
      } else if (action === "create_booking") {
        toolResult = await createBooking(admin, chatbot.business_id, chatbot_id, session_id, params);
      } else if (action === "get_bookings") {
        toolResult = await getBookings(admin, chatbot.business_id, params.phone);
      } else {
        finalReply = cleanText || aiText;
        break;
      }

      console.log(`[Chat] Tool result:`, JSON.stringify(toolResult));

      // Add AI message (clean text) and tool result to conversation
      allMessages.push({ role: "assistant", content: cleanText || `Executing ${action}...` });
      allMessages.push({
        role: "user",
        content: `[SYSTEM] Tool result for ${action}: ${JSON.stringify(toolResult)}. Now respond to the customer naturally based on this result. If the check shows available, proceed to create the booking using an action block. If booking was created, confirm with ALL details warmly.`,
      });
    }

    // 5. Save conversation
    let convId: string | null = null;
    if (session_id) {
      try {
        const { data: conv } = await admin.from("conversations").select("id").eq("session_id", session_id).single();
        if (conv) {
          convId = conv.id;
          await admin.from("conversations").update({ updated_at: new Date().toISOString(), ...(source_url ? { source_url } : {}) }).eq("id", convId);
        } else {
          const { data: newConv } = await admin.from("conversations").insert({ chatbot_id, session_id, source_url: source_url || null }).select("id").single();
          convId = newConv!.id;
        }
        await admin.from("messages").insert({ conversation_id: convId, role: "user", content: lastUserMsg });
        if (finalReply) {
          await admin.from("messages").insert({ conversation_id: convId, role: "assistant", content: finalReply });
          await admin.from("conversations").update({ updated_at: new Date().toISOString() }).eq("id", convId);
        }
      } catch (e) { console.error("Save conversation failed:", e); }
    }

    // 6. Return as SSE stream (compatible with existing frontend parser)
    const encoder = new TextEncoder();
    const stream = new ReadableStream({
      start(controller) {
        // Send as chunks for a more natural feel
        const words = finalReply.split(" ");
        let chunk = "";
        for (let i = 0; i < words.length; i++) {
          chunk += (i === 0 ? "" : " ") + words[i];
          if (i % 3 === 2 || i === words.length - 1) {
            const sseData = JSON.stringify({ choices: [{ delta: { content: chunk } }] });
            controller.enqueue(encoder.encode(`data: ${sseData}\n\n`));
            chunk = "";
          }
        }
        controller.enqueue(encoder.encode("data: [DONE]\n\n"));
        controller.close();
      },
    });

    return new Response(stream, {
      headers: { ...corsHeaders, "Content-Type": "text/event-stream" },
    });
  } catch (e) {
    console.error("chat error:", e);
    return new Response(JSON.stringify({ error: (e as Error).message }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
