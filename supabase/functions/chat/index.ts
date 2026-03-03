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

// ── TOOL DEFINITIONS ──────────────────────────────────
const BOOKING_TOOLS = [
  {
    type: "function" as const,
    function: {
      name: "check_availability",
      description: "Check if a specific date and time slot is available for booking. Call this before confirming any booking. Returns available=true/false and nearby available slots if the requested one is taken.",
      parameters: {
        type: "object",
        properties: {
          date: { type: "string", description: "Date in YYYY-MM-DD format" },
          time: { type: "string", description: "Time in HH:MM 24h format" },
          service: { type: "string", description: "Service the user wants to book" },
        },
        required: ["date", "time"],
      },
    },
  },
  {
    type: "function" as const,
    function: {
      name: "create_booking",
      description: "Create a confirmed booking after collecting all required details and verifying availability. Only call this when you have: customer name, phone, service, date, time.",
      parameters: {
        type: "object",
        properties: {
          customer_name: { type: "string" },
          customer_phone: { type: "string" },
          service: { type: "string" },
          date: { type: "string", description: "YYYY-MM-DD" },
          time: { type: "string", description: "HH:MM" },
          location: { type: "string", description: "Location or branch if multiple" },
          notes: { type: "string", description: "Any special requests" },
        },
        required: ["customer_name", "customer_phone", "service", "date", "time"],
      },
    },
  },
  {
    type: "function" as const,
    function: {
      name: "get_bookings",
      description: "Look up existing bookings for a customer by their phone number. Use when user asks about their booking or wants to reschedule or cancel.",
      parameters: {
        type: "object",
        properties: {
          phone: { type: "string", description: "Customer phone number" },
        },
        required: ["phone"],
      },
    },
  },
];

// ── TOOL IMPLEMENTATIONS ──────────────────────────────

async function checkAvailability(
  admin: any,
  businessId: string,
  date: string,
  time: string,
  _service?: string,
) {
  try {
    // Check if this slot is already booked
    const { data: existing } = await admin
      .from("appointments")
      .select("id, appointment_time")
      .eq("business_id", businessId)
      .eq("appointment_date", date)
      .eq("appointment_time", time + ":00")
      .eq("status", "confirmed");

    // Check if slot is blocked by owner
    const { data: blocked } = await admin
      .from("blocked_slots")
      .select("id")
      .eq("business_id", businessId)
      .eq("slot_date", date)
      .eq("slot_time", time + ":00");

    const isAvailable =
      (!existing || existing.length === 0) &&
      (!blocked || blocked.length === 0);

    if (isAvailable) {
      return {
        available: true,
        date,
        time,
        message: `Slot at ${time} on ${date} is available.`,
      };
    }

    // Find nearby available slots (same day)
    const { data: dayBookings } = await admin
      .from("appointments")
      .select("appointment_time")
      .eq("business_id", businessId)
      .eq("appointment_date", date)
      .eq("status", "confirmed");

    const { data: dayBlocked } = await admin
      .from("blocked_slots")
      .select("slot_time")
      .eq("business_id", businessId)
      .eq("slot_date", date);

    const taken = new Set([
      ...(dayBookings || []).map((b: any) => b.appointment_time?.slice(0, 5)),
      ...(dayBlocked || []).map((b: any) => b.slot_time?.slice(0, 5)),
    ]);

    const allSlots = [
      "09:00", "09:30", "10:00", "10:30", "11:00", "11:30", "12:00",
      "14:00", "14:30", "15:00", "15:30", "16:00", "16:30", "17:00", "17:30", "18:00",
    ];
    const alternatives = allSlots.filter((s) => !taken.has(s)).slice(0, 5);

    return {
      available: false,
      date,
      time,
      message: `Slot at ${time} on ${date} is already taken.`,
      alternatives:
        alternatives.length > 0
          ? `Available slots on ${date}: ${alternatives.join(", ")}`
          : `No slots available on ${date}. Try another date.`,
    };
  } catch (e: any) {
    return { available: false, error: e.message };
  }
}

async function createBooking(
  admin: any,
  businessId: string,
  chatbotId: string,
  sessionId: string | null,
  args: any,
) {
  try {
    const { data, error } = await admin
      .from("appointments")
      .insert({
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
      })
      .select()
      .single();

    if (error) throw error;

    return {
      success: true,
      booking_id: data.id,
      message: `Booking confirmed! ${args.customer_name} is booked for ${args.service} on ${args.date} at ${args.time}.`,
      details: {
        name: args.customer_name,
        phone: args.customer_phone,
        service: args.service,
        date: args.date,
        time: args.time,
      },
    };
  } catch (e: any) {
    return { success: false, error: e.message };
  }
}

async function getBookings(admin: any, businessId: string, phone: string) {
  try {
    const { data } = await admin
      .from("appointments")
      .select("*")
      .eq("business_id", businessId)
      .eq("customer_phone", phone)
      .eq("status", "confirmed")
      .order("appointment_date", { ascending: true })
      .limit(5);

    if (!data || data.length === 0) {
      return { found: false, message: `No confirmed bookings found for phone: ${phone}` };
    }

    return {
      found: true,
      bookings: data.map((b: any) => ({
        id: b.id,
        service: b.service_name,
        date: b.appointment_date,
        time: b.appointment_time,
        status: b.status,
      })),
    };
  } catch (e: any) {
    return { found: false, error: e.message };
  }
}

// ── EMBEDDING (RAG) ──────────────────────────────────

async function embedText(text: string): Promise<number[]> {
  const res = await fetch("https://api.openai.com/v1/embeddings", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${OPENAI_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ model: "text-embedding-3-small", input: text }),
  });
  const data = await res.json();
  return data.data?.[0]?.embedding || [];
}

// ── MAIN HANDLER ──────────────────────────────────────

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const { chatbot_id, messages, session_id, source_url } = await req.json();

    if (!chatbot_id || !messages?.length) {
      return new Response(JSON.stringify({ error: "chatbot_id and messages required" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const admin = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

    // 1. Get chatbot config
    const { data: chatbot } = await admin
      .from("chatbots")
      .select("system_prompt, business_id")
      .eq("id", chatbot_id)
      .single();

    if (!chatbot) throw new Error("Chatbot not found");

    // 2. RAG: Get relevant context from knowledge base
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
    } catch (e) {
      console.error("RAG search failed:", e);
    }

    // 3. Build system prompt with booking tools instructions
    const systemPrompt =
      (chatbot.system_prompt || "You are a helpful AI assistant.") +
      context +
      `

## BOOKING TOOLS
You have access to tools to handle bookings. Use them autonomously:
- When user wants to book → collect service, date, time, name, phone → call check_availability → if available call create_booking
- When user asks about their booking → call get_bookings with their phone
- Never make up availability — always call check_availability first
- After create_booking succeeds → confirm warmly with all details
- If slot unavailable → suggest alternatives from the tool response
- If user says "tomorrow", convert to a YYYY-MM-DD date. Today is ${new Date().toISOString().split("T")[0]}.
- For time, use 24h HH:MM format (e.g., 15:00 for 3 PM).`;

    // 4. AGENTIC LOOP — keep calling AI until no more tool calls
    const allMessages: any[] = [
      { role: "system", content: systemPrompt },
      ...messages,
    ];

    let finalReply = "";
    let iterations = 0;

    while (iterations < MAX_ITERATIONS) {
      iterations++;
      console.log(`[Chat] Agentic loop iteration ${iterations}`);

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
          tools: BOOKING_TOOLS,
          tool_choice: "auto",
          max_tokens: 800,
          temperature: 0.7,
        }),
      });

      if (!res.ok) {
        const errText = await res.text();
        console.error(`[Chat] AI call failed (${res.status}): ${errText}`);
        throw new Error("AI model unavailable");
      }

      const data = await res.json();
      const choice = data.choices?.[0];
      const message = choice?.message;

      if (!message) break;

      // Add assistant message to history
      allMessages.push(message);

      // If NO tool calls → AI is done, return text response
      if (!message.tool_calls || message.tool_calls.length === 0) {
        finalReply = message.content || "";
        break;
      }

      // Execute each tool call
      for (const toolCall of message.tool_calls) {
        const toolName = toolCall.function.name;
        let toolArgs: any = {};
        try {
          toolArgs = JSON.parse(toolCall.function.arguments || "{}");
        } catch {
          toolArgs = {};
        }

        console.log(`[Chat] Tool call: ${toolName}`, toolArgs);

        let toolResult: any;

        if (toolName === "check_availability") {
          toolResult = await checkAvailability(
            admin,
            chatbot.business_id,
            toolArgs.date,
            toolArgs.time,
            toolArgs.service,
          );
        } else if (toolName === "create_booking") {
          toolResult = await createBooking(
            admin,
            chatbot.business_id,
            chatbot_id,
            session_id,
            toolArgs,
          );
        } else if (toolName === "get_bookings") {
          toolResult = await getBookings(admin, chatbot.business_id, toolArgs.phone);
        } else {
          toolResult = { error: `Unknown tool: ${toolName}` };
        }

        console.log(`[Chat] Tool result:`, toolResult);

        // Add tool result to messages
        allMessages.push({
          role: "tool",
          tool_call_id: toolCall.id,
          content: JSON.stringify(toolResult),
        });
      }

      // Loop continues — AI reads tool results and responds
    }

    // 5. Save conversation to DB
    let convId: string | null = null;
    if (session_id) {
      try {
        const { data: conv } = await admin
          .from("conversations")
          .select("id")
          .eq("session_id", session_id)
          .single();

        if (conv) {
          convId = conv.id;
          await admin
            .from("conversations")
            .update({
              updated_at: new Date().toISOString(),
              ...(source_url ? { source_url } : {}),
            })
            .eq("id", convId);
        } else {
          const { data: newConv } = await admin
            .from("conversations")
            .insert({ chatbot_id, session_id, source_url: source_url || null })
            .select("id")
            .single();
          convId = newConv!.id;
        }

        // Save user message
        await admin.from("messages").insert({
          conversation_id: convId,
          role: "user",
          content: lastUserMsg,
        });

        // Save assistant reply
        if (finalReply) {
          await admin.from("messages").insert({
            conversation_id: convId,
            role: "assistant",
            content: finalReply,
          });
          await admin
            .from("conversations")
            .update({ updated_at: new Date().toISOString() })
            .eq("id", convId);
        }
      } catch (e) {
        console.error("Save conversation failed:", e);
      }
    }

    // 6. Return final reply as SSE stream (for compatibility with existing frontend)
    const encoder = new TextEncoder();
    const stream = new ReadableStream({
      start(controller) {
        // Send the full reply as a single SSE chunk (non-streaming for tool-call responses)
        const sseData = JSON.stringify({
          choices: [{ delta: { content: finalReply } }],
        });
        controller.enqueue(encoder.encode(`data: ${sseData}\n\n`));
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
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
