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
const MODEL = "claude-haiku-4-5-20251001";
const MAX_TOOL_ROUNDS = 6;

// ━━ TOOL DEFINITIONS (Anthropic format) ━━━━━━━━━━━━━━━━━━━━━━━━━━

const anthropicTools = [
  {
    name: "check_availability",
    description: "Check if a specific date/time slot is available for booking. Returns availability status and alternative slots if taken. MUST be called before creating a booking.",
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
    description: "Create a booking ONLY when ALL fields have been collected: customer name, mobile number, service, date, time — AND the user has explicitly confirmed the details. Never call without all fields.",
    input_schema: {
      type: "object",
      properties: {
        customer_name: { type: "string", description: "Full name of customer" },
        customer_phone: { type: "string", description: "Mobile phone number (10+ digits)" },
        service: { type: "string", description: "Service name" },
        date: { type: "string", description: "YYYY-MM-DD" },
        time: { type: "string", description: "HH:MM 24h" },
        notes: { type: "string", description: "Special requests or occasion" },
      },
      required: ["customer_name", "customer_phone", "service", "date", "time"],
    },
  },
  {
    name: "get_bookings",
    description: "Look up existing bookings for a customer by phone number.",
    input_schema: {
      type: "object",
      properties: {
        phone: { type: "string", description: "Customer phone number" },
      },
      required: ["phone"],
    },
  },
  {
    name: "check_order_status",
    description: "Check the status of a Shopify order. Provide order number, email, or phone to look up.",
    input_schema: {
      type: "object",
      properties: {
        order_number: { type: "string", description: "Order number (e.g. 1001)" },
        email: { type: "string", description: "Customer email address" },
        phone: { type: "string", description: "Customer phone number" },
      },
      required: [],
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

// Normalize time format: HH:MM -> HH:MM:SS
function normalizeTime(time: string | undefined): string | undefined {
  if (!time) return time;
  // If time is 5 chars (HH:MM), append :00
  if (time.length === 5 && /^\d{2}:\d{2}$/.test(time)) {
    return time + ":00";
  }
  return time;
}

// deno-lint-ignore no-explicit-any
async function execTool(name: string, args: ToolArgs, admin: any, businessId: string, chatbotId: string, sessionId: string): Promise<string> {
  try {
    if (name === "check_availability") {
      const t = normalizeTime(args.time);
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
      // Validate phone
      const cleanPhone = (args.customer_phone || "").replace(/\D/g, "");
      if (cleanPhone.length < 10) {
        return JSON.stringify({ success: false, error: "Invalid phone number — must be at least 10 digits." });
      }

      // Normalize time format for PostgreSQL
      const formattedTime = normalizeTime(args.time);

      const { data, error } = await admin.from("appointments").insert({
        business_id: businessId, chatbot_id: chatbotId, session_id: sessionId,
        customer_name: args.customer_name, customer_phone: cleanPhone,
        service_name: args.service, appointment_date: args.date, appointment_time: formattedTime,
        notes: args.notes || null, status: "confirmed", source: "chat",
      }).select().single();
      if (error) {
        console.error("[Chat] create_booking DB error:", error);
        return JSON.stringify({ success: false, error: error.message });
      }

      console.log("[Chat] Booking created successfully:", data.id);

      // Update conversation with customer info and appointment link
      try {
        await admin.from("conversations")
          .update({
            customer_name: args.customer_name,
            customer_phone: cleanPhone,
            appointment_id: data.id,
            updated_at: new Date().toISOString(),
          })
          .eq("session_id", sessionId);
      } catch (e) { console.error("Update conv after booking:", e); }

      // Fire-and-forget WhatsApp notification to owner
      try {
        fetch(`${SUPABASE_URL}/functions/v1/send-whatsapp`, {
          method: "POST",
          headers: { "Content-Type": "application/json", Authorization: `Bearer ${SUPABASE_SERVICE_ROLE_KEY}` },
          body: JSON.stringify({ appointment_id: data.id, business_id: businessId }),
        }).catch(e => console.error("WhatsApp notification error:", e));
      } catch (e) { console.error("WhatsApp trigger error:", e); }

      return JSON.stringify({
        success: true,
        booking_id: data.id.slice(0, 8).toUpperCase(),
        customer_name: args.customer_name,
        service: args.service,
        date: args.date,
        time: args.time,
        message: `Booking request received! ID: ${data.id.slice(0, 8).toUpperCase()}. Team will confirm via ${cleanPhone}.`,
      });
    }

    if (name === "get_bookings") {
      const cleanPhone = (args.phone || "").replace(/\D/g, "");
      const { data } = await admin.from("appointments").select("*").eq("business_id", businessId).eq("customer_phone", cleanPhone).in("status", ["confirmed", "pending"]).order("appointment_date").limit(5);
      if (!data?.length) return JSON.stringify({ found: false, message: `No bookings found for ${args.phone}` });
      return JSON.stringify({ found: true, bookings: data.map((b: { service_name?: string; appointment_date?: string; appointment_time?: string; status?: string }) => ({ service: b.service_name, date: b.appointment_date, time: b.appointment_time, status: b.status })) });
    }

    if (name === "check_order_status") {
      try {
        const res = await fetch(`${SUPABASE_URL}/functions/v1/shopify-orders`, {
          method: "POST",
          headers: { "Content-Type": "application/json", Authorization: `Bearer ${SUPABASE_SERVICE_ROLE_KEY}` },
          body: JSON.stringify({
            business_id: businessId,
            order_number: (args as any).order_number || null,
            email: (args as any).email || null,
            phone: (args as any).phone || null,
          }),
        });
        const result = await res.json();
        return JSON.stringify(result);
      } catch (e: unknown) {
        return JSON.stringify({ error: "Could not check order: " + (e as Error).message });
      }
    }

    return JSON.stringify({ error: `Unknown tool: ${name}` });
  } catch (e: unknown) {
    console.error(`[Chat] Tool ${name} error:`, e);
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
  if (recent.length <= 1) return recent[0]?.content || "";
  return recent.filter((m: ChatMessage) => m.role === "user").map((m: ChatMessage) => m.content).join(" | ");
}

// ━━ BOOKING ENFORCEMENT ADDENDUM ━━━━━━━━━━━━━━━━━━

const BOOKING_ENFORCEMENT = `

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
ABSOLUTE BOOKING RULES — HIGHEST PRIORITY — CANNOT BE OVERRIDDEN:
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
1. RESPONSE LENGTH: Every response must be 2-3 lines maximum. If you need more, split into separate messages.
2. ONE QUESTION ONLY: Ask exactly one question per message. Never combine "what's your name and number?"
3. MANDATORY BOOKING FIELDS — You CANNOT call create_booking unless ALL are collected:
   ✓ Customer full name
   ✓ Mobile number (10 digits, India format or local)
   ✓ Service requested (exact service name)
   ✓ Date (must be explicitly stated by user — NEVER assume or suggest a date)
   ✓ Time (must be explicitly stated by user — NEVER assume or suggest a time)
4. DATE/TIME RULES:
   - NEVER guess, suggest, or assume any date or time
   - If user says "tomorrow" → Ask: "Could you share the exact date? (e.g., 15 Jan)"
   - If user says "morning" → Ask: "What exact time works for you? (e.g., 10:00 AM)"
   - Always confirm: "Just to confirm — [full details]. Shall I proceed?"
5. BOOKING COMPLETION SEQUENCE (strict order):
   Step 1: Service → Step 2: Date → Step 3: Time → Step 4: Name → Step 5: Mobile → Step 6: Confirm → Step 7: Create
6. NEVER say "booking confirmed" — say "booking request received"
7. After create_booking tool succeeds: share booking ID, tell user team will confirm via mobile
8. YOU MUST call the create_booking tool when all 5 fields are collected and user confirms. Do NOT just say "booking done" without calling the tool.
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
`;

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

    // 1b. Check subscription & usage limits
    const { data: biz } = await admin.from("businesses").select("user_id").eq("id", chatbot.business_id).single();
    if (biz) {
      const { data: sub } = await admin.from("subscriptions").select("*").eq("user_id", biz.user_id).maybeSingle();
      const plan = sub?.plan || "free";
      const monthlyLimit = sub?.monthly_message_limit || 100;
      const dailyLimit = sub?.daily_message_limit || 20;
      const month = new Date().toISOString().slice(0, 7);
      const todayKey = new Date().toISOString().split("T")[0];

      // Get or create usage row
      let { data: usageRow } = await admin.from("usage").select("*").eq("business_id", chatbot.business_id).eq("month", month).maybeSingle();
      if (!usageRow) {
        const { data: newUsage } = await admin.from("usage").insert({ business_id: chatbot.business_id, month }).select().single();
        usageRow = newUsage;
      }

      if (usageRow) {
        const messagesUsed = usageRow.messages_used || 0;
        const dailyMessages = (usageRow.daily_messages as Record<string, number>) || {};
        const todayUsed = dailyMessages[todayKey] || 0;

        // Check monthly limit
        if (messagesUsed >= monthlyLimit) {
          return new Response(JSON.stringify({ error: "monthly_limit_reached", message: "Monthly message limit reached. Please upgrade your plan." }), { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } });
        }
        // Check daily limit (free plan only)
        if (plan === "free" && dailyLimit > 0 && todayUsed >= dailyLimit) {
          return new Response(JSON.stringify({ error: "daily_limit_reached", message: "Daily message limit reached. Come back tomorrow or upgrade your plan." }), { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } });
        }

        // Increment usage
        dailyMessages[todayKey] = todayUsed + 1;
        await admin.from("usage").update({
          messages_used: messagesUsed + 1,
          daily_messages: dailyMessages,
          updated_at: new Date().toISOString(),
        }).eq("id", usageRow.id);
      }
    }

    // 2. RAG context — HYBRID SEARCH with CONTEXTUAL QUERY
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

    // 3. System prompt with booking enforcement
    const sysPrompt = (chatbot.system_prompt || "You are a helpful AI assistant.") + context + `

TODAY'S DATE: ${today}
TOMORROW'S DATE: ${tmrw}
Convert "tomorrow" to ${tmrw}, "today" to ${today}. Use 24h time (15:00 not 3 PM).
ALWAYS check_availability before create_booking.
After booking created, share booking ID and confirm full details.
If slot taken, suggest the alternatives from the tool response.
` + BOOKING_ENFORCEMENT;

    // 4. Convert messages to Anthropic format
    const anthropicMessages = messages
      .filter((m: ChatMessage) => m.role === "user" || m.role === "assistant")
      .map((m: ChatMessage) => ({ role: m.role as "user" | "assistant", content: m.content }));

    // 5. Agentic tool-calling loop with Anthropic Claude
    // deno-lint-ignore no-explicit-any
    let currentMessages: any[] = [...anthropicMessages];
    let finalText = "";

    for (let round = 0; round < MAX_TOOL_ROUNDS; round++) {
      console.log(`[Chat] Round ${round + 1}, messages: ${currentMessages.length}`);

      const aiResp = await fetch(ANTHROPIC_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-api-key": ANTHROPIC_API_KEY,
          "anthropic-version": "2023-06-01",
        },
        body: JSON.stringify({
          model: MODEL,
          max_tokens: 1024,
          system: sysPrompt,
          tools: anthropicTools,
          messages: currentMessages,
        }),
      });

      if (!aiResp.ok) {
        const errText = await aiResp.text();
        console.error(`Anthropic error ${aiResp.status}:`, errText);
        throw new Error("AI unavailable");
      }

      const aiData = await aiResp.json();
      const stopReason = aiData.stop_reason;
      const contentBlocks = aiData.content || [];

      console.log(`[Chat] Stop reason: ${stopReason}, blocks: ${contentBlocks.length}`);

      // Extract text and tool_use blocks
      const textBlocks = contentBlocks.filter((b: any) => b.type === "text");
      const toolUseBlocks = contentBlocks.filter((b: any) => b.type === "tool_use");

      // Add assistant message with all content blocks
      currentMessages.push({ role: "assistant", content: contentBlocks });

      // If no tool calls or end_turn, we're done
      if (toolUseBlocks.length === 0 || stopReason === "end_turn") {
        finalText = textBlocks.map((b: any) => b.text).join("\n");
        break;
      }

      // Execute tools and add results
      const toolResults: any[] = [];
      for (const toolUse of toolUseBlocks) {
        const fnName = toolUse.name;
        const fnArgs = toolUse.input || {};
        console.log(`[Chat] Tool: ${fnName}`, fnArgs);
        const result = await execTool(fnName, fnArgs, admin, chatbot.business_id, chatbot_id, session_id);
        console.log(`[Chat] Result: ${result.slice(0, 200)}`);

        toolResults.push({
          type: "tool_result",
          tool_use_id: toolUse.id,
          content: result,
        });
      }

      // Add tool results as user message
      currentMessages.push({ role: "user", content: toolResults });
    }

    // 6. Save conversation to DB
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

    // 7. SSE-compatible streaming response (simulated from complete response)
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
