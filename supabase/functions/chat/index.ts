import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.97.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const ANTHROPIC_API_KEY = Deno.env.get("ANTHROPIC_API_KEY")!;
const OPENAI_API_KEY = Deno.env.get("OPENAI_API_KEY")!;
const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

const ANTHROPIC_URL = "https://api.anthropic.com/v1/messages";
const MODEL = "claude-sonnet-4-20250514";
const MAX_TOOL_ROUNDS = 5;

// ━━ TOOL DEFINITIONS (Anthropic format) ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

const tools = [
  {
    name: "check_availability",
    description: "Check if a specific date/time slot is available for booking. Returns availability status and alternative slots if taken. ALWAYS call this before creating a booking.",
    input_schema: {
      type: "object",
      properties: {
        date: { type: "string", description: "Date in YYYY-MM-DD format" },
        time: { type: "string", description: "Time in HH:MM 24-hour format" },
        service: { type: "string", description: "Name of service to book" },
      },
      required: ["date", "time"],
    },
  },
  {
    name: "create_booking",
    description: "Create a confirmed booking after verifying availability. Only call AFTER check_availability returns available=true AND you have all required customer details.",
    input_schema: {
      type: "object",
      properties: {
        customer_name: { type: "string", description: "Full name of customer" },
        customer_phone: { type: "string", description: "Phone number" },
        service: { type: "string", description: "Service name" },
        date: { type: "string", description: "YYYY-MM-DD" },
        time: { type: "string", description: "HH:MM" },
        notes: { type: "string", description: "Special requests" },
      },
      required: ["customer_name", "customer_phone", "service", "date", "time"],
    },
  },
  {
    name: "get_bookings",
    description: "Look up existing bookings for a customer by phone number. Use when customer asks about, wants to reschedule, or cancel their bookings.",
    input_schema: {
      type: "object",
      properties: {
        phone: { type: "string", description: "Customer phone number" },
      },
      required: ["phone"],
    },
  },
];

// ━━ TOOL IMPLEMENTATIONS ━━━━━━━━━━━━━━━━━━━━━━━━━━

interface ToolArgs {
  date?: string;
  time?: string;
  service?: string;
  customer_name?: string;
  customer_phone?: string;
  phone?: string;
  notes?: string;
}

// deno-lint-ignore no-explicit-any
async function execTool(name: string, args: ToolArgs, admin: any, businessId: string, chatbotId: string, sessionId: string): Promise<string> {
  try {
    if (name === "check_availability") {
      const t = args.time?.length === 5 ? args.time + ":00" : args.time;
      const { data: booked } = await admin.from("appointments").select("id").eq("business_id", businessId).eq("appointment_date", args.date).eq("appointment_time", t).eq("status", "confirmed");
      const { data: blocked } = await admin.from("blocked_slots").select("id").eq("business_id", businessId).eq("slot_date", args.date).eq("slot_time", t);
      const isFree = (!booked?.length) && (!blocked?.length);

      if (isFree) return JSON.stringify({ available: true, date: args.date, time: args.time, message: `${args.time} on ${args.date} is available!` });

      const { data: db } = await admin.from("appointments").select("appointment_time").eq("business_id", businessId).eq("appointment_date", args.date).eq("status", "confirmed");
      const { data: bl } = await admin.from("blocked_slots").select("slot_time").eq("business_id", businessId).eq("slot_date", args.date);
      const taken = new Set([
        ...(db || []).map((r: { appointment_time?: string }) => r.appointment_time?.slice(0, 5)),
        ...(bl || []).map((r: { slot_time?: string }) => r.slot_time?.slice(0, 5)),
      ]);
      const free = ["09:00", "09:30", "10:00", "10:30", "11:00", "11:30", "12:00", "14:00", "14:30", "15:00", "15:30", "16:00", "16:30", "17:00", "17:30", "18:00"].filter(s => !taken.has(s)).slice(0, 5);
      return JSON.stringify({ available: false, date: args.date, time: args.time, alternatives: free, message: `${args.time} on ${args.date} is taken. Available: ${free.join(", ") || "none that day"}` });
    }

    if (name === "create_booking") {
      const { data, error } = await admin.from("appointments").insert({
        business_id: businessId, chatbot_id: chatbotId, session_id: sessionId,
        customer_name: args.customer_name, customer_phone: args.customer_phone,
        service_name: args.service, appointment_date: args.date, appointment_time: args.time,
        notes: args.notes || null, status: "confirmed", source: "chat",
      }).select().single();
      if (error) return JSON.stringify({ success: false, error: error.message });
      return JSON.stringify({ success: true, booking_id: data.id, customer_name: args.customer_name, service: args.service, date: args.date, time: args.time, message: "Booking confirmed!" });
    }

    if (name === "get_bookings") {
      const { data } = await admin.from("appointments").select("*").eq("business_id", businessId).eq("customer_phone", args.phone).in("status", ["confirmed", "pending"]).order("appointment_date").limit(5);
      if (!data?.length) return JSON.stringify({ found: false, message: `No bookings found for ${args.phone}` });
      return JSON.stringify({ found: true, bookings: data.map((b: { service_name?: string; appointment_date?: string; appointment_time?: string; status?: string }) => ({ service: b.service_name, date: b.appointment_date, time: b.appointment_time, status: b.status })) });
    }

    return JSON.stringify({ error: `Unknown tool: ${name}` });
  } catch (e: unknown) {
    return JSON.stringify({ error: (e as Error).message });
  }
}

// ━━ EMBEDDING ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

async function embedText(text: string): Promise<number[]> {
  const r = await fetch("https://api.openai.com/v1/embeddings", {
    method: "POST",
    headers: { Authorization: `Bearer ${OPENAI_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({ model: "text-embedding-3-small", input: text }),
  });
  return (await r.json()).data?.[0]?.embedding || [];
}

// ━━ CONTEXTUAL QUERY ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

interface ChatMessage {
  role: string;
  content: string;
}

function buildContextualQuery(messages: ChatMessage[]): string {
  const recent = messages.filter((m: ChatMessage) => m.role === "user" || m.role === "assistant").slice(-5);
  if (recent.length <= 1) {
    return recent[0]?.content || "";
  }
  const userMsgs = recent.filter((m: ChatMessage) => m.role === "user").map((m: ChatMessage) => m.content);
  return userMsgs.join(" | ");
}

// ━━ CONVERT MESSAGES TO ANTHROPIC FORMAT ━━━━━━━━━━━

function toAnthropicMessages(messages: ChatMessage[]): { role: string; content: string }[] {
  return messages
    .filter((m: ChatMessage) => m.role === "user" || m.role === "assistant")
    .map((m: ChatMessage) => ({ role: m.role, content: m.content }));
}

// ━━ MAIN HANDLER ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const { chatbot_id, messages, session_id, source_url } = await req.json();
    if (!chatbot_id || !messages?.length) {
      return new Response(JSON.stringify({ error: "chatbot_id and messages required" }), { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    const admin = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

    // 1. Chatbot config
    const { data: chatbot } = await admin.from("chatbots").select("system_prompt, business_id").eq("id", chatbot_id).single();
    if (!chatbot) throw new Error("Chatbot not found");

    // 2. RAG context
    const lastUserMsg = [...messages].reverse().find((m: ChatMessage) => m.role === "user")?.content || "";
    const contextualQuery = buildContextualQuery(messages);
    let context = "";

    try {
      const emb = await embedText(contextualQuery);
      if (emb.length) {
        // deno-lint-ignore no-explicit-any
        let docs: any[] = [];
        try {
          const { data: hybridDocs } = await admin.rpc("hybrid_match_documents", {
            query_embedding: JSON.stringify(emb),
            query_text: lastUserMsg,
            chatbot_id_param: chatbot_id,
            match_count: 5,
            match_threshold: 0.35,
          });
          docs = hybridDocs || [];
        } catch (hybridErr) {
          console.error("Hybrid search failed, falling back to vector-only:", hybridErr);
          const { data: vecDocs } = await admin.rpc("match_documents", {
            query_embedding: JSON.stringify(emb),
            chatbot_id_param: chatbot_id,
            match_count: 5,
            match_threshold: 0.4,
          });
          docs = vecDocs || [];
        }

        if (docs.length) {
          // deno-lint-ignore no-explicit-any
          context = "\n\nKnowledge base:\n" + docs.map((d: any) => {
            const source = d.metadata?.page_title ? `[Source: ${d.metadata.page_title}]` : "";
            return `${source}\n${d.content}`;
          }).join("\n---\n");
        }
      }
    } catch (e) { console.error("RAG error:", e); }

    const today = new Date().toISOString().split("T")[0];
    const tmrw = new Date(Date.now() + 86400000).toISOString().split("T")[0];

    // 3. System prompt
    const sysPrompt = (chatbot.system_prompt || "You are a helpful AI assistant.") + context + `

BOOKING INSTRUCTIONS:
You have booking tools available. Use them to help customers book appointments.
- To book: collect service, date, time, customer name, phone → check_availability → if available → create_booking
- Convert "tomorrow" to ${tmrw}, "today" to ${today}. Use 24h time (15:00 not 3 PM).
- ALWAYS check_availability before create_booking.
- After booking created, confirm with full details (name, service, date, time).
- If slot taken, suggest the alternatives from the tool response.
- If customer asks about existing bookings, use get_bookings with their phone.`;

    // 4. Agentic tool-calling loop with Anthropic API
    const anthropicMessages = toAnthropicMessages(messages);
    // deno-lint-ignore no-explicit-any
    let conv: any[] = [...anthropicMessages];
    let finalText = "";

    for (let round = 0; round < MAX_TOOL_ROUNDS; round++) {
      console.log(`[Chat] Round ${round + 1}`);

      const aiResp = await fetch(ANTHROPIC_URL, {
        method: "POST",
        headers: {
          "x-api-key": ANTHROPIC_API_KEY,
          "anthropic-version": "2023-06-01",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: MODEL,
          system: sysPrompt,
          messages: conv,
          tools,
          max_tokens: 1024,
          temperature: 0.7,
        }),
      });

      if (!aiResp.ok) {
        console.error(`AI error ${aiResp.status}:`, await aiResp.text());
        throw new Error("AI unavailable");
      }

      const aiData = await aiResp.json();
      const stopReason = aiData.stop_reason;
      // deno-lint-ignore no-explicit-any
      const contentBlocks = aiData.content || [];

      // Extract text from response
      // deno-lint-ignore no-explicit-any
      const textBlocks = contentBlocks.filter((b: any) => b.type === "text");
      // deno-lint-ignore no-explicit-any
      const toolUseBlocks = contentBlocks.filter((b: any) => b.type === "tool_use");

      if (stopReason !== "tool_use" || toolUseBlocks.length === 0) {
        // No tool calls, we have the final response
        // deno-lint-ignore no-explicit-any
        finalText = textBlocks.map((b: any) => b.text).join("");
        break;
      }

      // Add assistant response with tool_use to conversation
      conv.push({ role: "assistant", content: contentBlocks });

      // Execute tools and add results
      // deno-lint-ignore no-explicit-any
      const toolResults: any[] = [];
      // deno-lint-ignore no-explicit-any
      for (const tc of toolUseBlocks) {
        const args = tc.input || {};
        console.log(`[Chat] Tool: ${tc.name}`, args);

        const result = await execTool(tc.name, args, admin, chatbot.business_id, chatbot_id, session_id);
        console.log(`[Chat] Result: ${result.slice(0, 200)}`);

        toolResults.push({
          type: "tool_result",
          tool_use_id: tc.id,
          content: result,
        });
      }

      conv.push({ role: "user", content: toolResults });

      // If there was also text in the tool_use response, capture it
      if (textBlocks.length > 0 && round === MAX_TOOL_ROUNDS - 1) {
        // deno-lint-ignore no-explicit-any
        finalText = textBlocks.map((b: any) => b.text).join("");
      }
    }

    // 5. Save conversation to DB
    if (session_id) {
      try {
        let convId: string;
        const { data: existing } = await admin.from("conversations").select("id").eq("session_id", session_id).maybeSingle();
        if (existing) {
          convId = existing.id;
          await admin.from("conversations").update({ updated_at: new Date().toISOString(), ...(source_url ? { source_url } : {}) }).eq("id", convId);
        } else {
          const { data: newC } = await admin.from("conversations").insert({ chatbot_id, session_id, source_url: source_url || null }).select("id").single();
          convId = newC!.id;
        }
        await admin.from("messages").insert({ conversation_id: convId, role: "user", content: lastUserMsg });
        if (finalText) {
          await admin.from("messages").insert({ conversation_id: convId, role: "assistant", content: finalText });
          await admin.from("conversations").update({ updated_at: new Date().toISOString() }).eq("id", convId);
        }
      } catch (e) { console.error("Save conv error:", e); }
    }

    // 6. SSE-compatible streaming response
    const encoder = new TextEncoder();
    const stream = new ReadableStream({
      start(controller) {
        const words = finalText.split(" ");
        for (let i = 0; i < words.length; i += 3) {
          const chunk = words.slice(i, i + 3).join(" ");
          controller.enqueue(encoder.encode(`data: ${JSON.stringify({ choices: [{ delta: { content: (i > 0 ? " " : "") + chunk } }] })}\n\n`));
        }
        controller.enqueue(encoder.encode("data: [DONE]\n\n"));
        controller.close();
      },
    });

    return new Response(stream, { headers: { ...corsHeaders, "Content-Type": "text/event-stream" } });

  } catch (e: unknown) {
    console.error("chat error:", e);
    return new Response(JSON.stringify({ error: (e as Error).message }), { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } });
  }
});
