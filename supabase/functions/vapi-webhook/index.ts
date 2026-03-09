import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.97.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  const admin = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

  try {
    // Extract chatbot_id from URL query params as fallback
    const url = new URL(req.url);
    const urlChatbotId = url.searchParams.get("chatbot_id") || undefined;
    const urlSessionId = url.searchParams.get("session_id") || undefined;

    const body = await req.json();
    const messageType = body.message?.type || body.type;

    console.log("[Vapi Webhook] Received type:", messageType);
    console.log("[Vapi Webhook] URL chatbot_id:", urlChatbotId);
    console.log("[Vapi Webhook] Payload preview:", JSON.stringify(body).slice(0, 800));

    // Helper: resolve chatbot_id from metadata OR URL params
    function resolveChatbotId(bodyObj: any): string | undefined {
      const metadata = bodyObj.message?.call?.metadata || bodyObj.call?.metadata || {};
      return metadata.chatbot_id || urlChatbotId;
    }

    // ──────────── Handle tool-calls ────────────
    if (messageType === "tool-calls") {
      const toolCallList = body.message?.toolCallList || body.toolCallList || [];
      const chatbotId = resolveChatbotId(body);

      console.log(`[Vapi] tool-calls received: ${toolCallList.length} tools, chatbot: ${chatbotId}`);

      if (!chatbotId) {
        return new Response(JSON.stringify({ results: toolCallList.map((tc: any) => ({ toolCallId: tc.id, result: "Missing chatbot_id" })) }), {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      const { data: chatbot } = await admin.from("chatbots").select("business_id").eq("id", chatbotId).single();
      if (!chatbot) {
        return new Response(JSON.stringify({ results: toolCallList.map((tc: any) => ({ toolCallId: tc.id, result: "Chatbot not found" })) }), {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      const businessId = chatbot.business_id;
      const results = [];

      for (const toolCall of toolCallList) {
        const funcName = toolCall.function?.name || toolCall.name;
        const funcArgs = toolCall.function?.arguments || toolCall.parameters || {};
        console.log(`[Vapi] Executing tool: ${funcName}`, JSON.stringify(funcArgs));

        let result = await executeToolFunction(admin, funcName, funcArgs, businessId, chatbotId, body);
        results.push({ toolCallId: toolCall.id, result: JSON.stringify(result) });
      }

      console.log("[Vapi] tool-calls results:", JSON.stringify(results).slice(0, 500));
      return new Response(JSON.stringify({ results }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // ──────────── Handle function-call (legacy) ────────────
    if (messageType === "function-call") {
      const funcName = body.message?.functionCall?.name || body.functionCall?.name;
      const funcArgs = body.message?.functionCall?.parameters || body.functionCall?.parameters || {};
      const chatbotId = resolveChatbotId(body);

      console.log(`[Vapi] function-call: ${funcName}, chatbot: ${chatbotId}`);

      if (!chatbotId) {
        return new Response(JSON.stringify({ error: "Missing chatbot_id" }), {
          status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      const { data: chatbot } = await admin.from("chatbots").select("business_id").eq("id", chatbotId).single();
      if (!chatbot) {
        return new Response(JSON.stringify({ result: "Chatbot not found" }), {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      const result = await executeToolFunction(admin, funcName, funcArgs, chatbot.business_id, chatbotId, body);
      console.log(`[Vapi] function-call result:`, JSON.stringify(result).slice(0, 300));
      return new Response(JSON.stringify({ result: JSON.stringify(result) }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // ──────────── Handle end-of-call-report ────────────
    if (messageType === "end-of-call-report") {
      const report = body.message || body;
      const call = report.call || {};
      const chatbotId = resolveChatbotId(body);

      console.log("[Vapi] End of call report for chatbot:", chatbotId);

      if (!chatbotId) {
        console.warn("[Vapi] No chatbot_id found in metadata or URL params, skipping");
        return new Response(JSON.stringify({ success: true }), {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      const { data: chatbot } = await admin.from("chatbots").select("business_id").eq("id", chatbotId).single();
      if (!chatbot) {
        console.warn("[Vapi] Chatbot not found:", chatbotId);
        return new Response(JSON.stringify({ success: true, message: "Chatbot not found" }), {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      const businessId = chatbot.business_id;

      // Build transcript from messages
      const messages = report.messages || report.transcript || report.artifact?.messages || [];
      let transcriptText = "";
      const transcriptMessages: { role: string; content: string }[] = [];

      if (Array.isArray(messages)) {
        for (const m of messages) {
          if (m.role === "system") continue; // skip system messages
          const content = m.message || m.content || "";
          if (!content) continue;
          const displayRole = m.role === "assistant" ? "AI" : "Customer";
          transcriptText += `${displayRole}: ${content}\n`;
          transcriptMessages.push({ role: m.role === "assistant" ? "assistant" : "user", content });
        }
      }

      // Determine outcome
      let outcome = "inquiry";
      const summary = (report.summary || report.analysis?.summary || "").toLowerCase();
      if (summary.includes("book") || summary.includes("appointment") || summary.includes("scheduled")) {
        outcome = "booked";
      } else if (report.endedReason === "customer-ended-call" || report.endedReason === "assistant-ended-call") {
        outcome = "completed";
      } else if (report.endedReason === "no-answer" || report.endedReason === "missed") {
        outcome = "missed";
      }

      const durationSeconds = Math.round(report.durationSeconds || report.duration || 0);
      const callerNumber = call.customer?.number || report.phoneNumber || "Widget Call";
      const callId = call.id || urlSessionId || `voice-${Date.now()}`;

      // 1. Create conversation for this voice call
      let conversationId: string | null = null;
      try {
        const { data: conv, error: convErr } = await admin.from("conversations").insert({
          chatbot_id: chatbotId,
          session_id: callId,
          conversation_type: "voice",
          status: "ended",
          duration_seconds: durationSeconds,
          customer_phone: callerNumber !== "Widget Call" ? callerNumber : null,
        }).select("id").single();

        if (convErr) {
          console.error("[Vapi] Error creating conversation:", convErr);
          // Try to find existing conversation by session_id
          const { data: existing } = await admin.from("conversations")
            .select("id").eq("session_id", callId).single();
          if (existing) {
            conversationId = existing.id;
            await admin.from("conversations").update({
              conversation_type: "voice",
              duration_seconds: durationSeconds,
              status: "ended",
              updated_at: new Date().toISOString(),
            }).eq("id", conversationId);
          }
        } else {
          conversationId = conv?.id || null;
        }
      } catch (e) { console.error("[Vapi] Conv create error:", e); }

      // 2. Save transcript messages to messages table
      if (conversationId && transcriptMessages.length > 0) {
        try {
          const msgInserts = transcriptMessages.map((m) => ({
            conversation_id: conversationId!,
            role: m.role,
            content: m.content,
            message_type: "voice",
          }));
          const { error: msgErr } = await admin.from("messages").insert(msgInserts);
          if (msgErr) console.error("[Vapi] Error saving messages:", msgErr);
          else console.log(`[Vapi] Saved ${msgInserts.length} voice messages`);
        } catch (e) { console.error("[Vapi] Messages insert error:", e); }
      }

      // 3. Save call log
      const { error: logError } = await admin.from("call_logs").insert({
        business_id: businessId,
        direction: call.type === "outboundPhoneCall" ? "outbound" : "inbound",
        caller_number: callerNumber,
        duration_seconds: durationSeconds,
        outcome,
        status: "completed",
        transcript: transcriptText || null,
        summary: report.summary || report.analysis?.summary || null,
        recording_url: report.recordingUrl || null,
        omnidim_call_id: call.id || null,
        extracted_data: {
          messages: (messages || []).slice(0, 20),
          endedReason: report.endedReason,
          analysis: report.analysis,
          conversation_id: conversationId,
        },
      });

      if (logError) console.error("[Vapi] Error saving call log:", logError);
      else console.log("[Vapi] Call log saved successfully");

      // 4. Link appointment if booking was made during this call
      if (conversationId) {
        try {
          const { data: appts } = await admin.from("appointments")
            .select("id").eq("session_id", callId).limit(1);
          if (appts?.length) {
            await admin.from("conversations")
              .update({ appointment_id: appts[0].id })
              .eq("id", conversationId);
            console.log("[Vapi] Linked appointment to conversation");
          }
        } catch (e) { console.error("[Vapi] Appointment link error:", e); }
      }

      return new Response(JSON.stringify({ success: true }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Handle other types
    if (messageType === "assistant-request") {
      return new Response(JSON.stringify({}), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    console.log("[Vapi Webhook] Unhandled type:", messageType);
    return new Response(JSON.stringify({ success: true }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });

  } catch (err: any) {
    console.error("[Vapi Webhook] Error:", err);
    return new Response(JSON.stringify({ error: err.message }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});

// ──────────── Shared tool execution logic ────────────
async function executeToolFunction(
  admin: any, funcName: string, funcArgs: any,
  businessId: string, chatbotId: string, body: any
): Promise<any> {
  // check_availability
  if (funcName === "check_availability") {
    const t = funcArgs.time?.length === 5 ? funcArgs.time + ":00" : funcArgs.time;
    const { data: booked } = await admin.from("appointments")
      .select("id").eq("business_id", businessId)
      .eq("appointment_date", funcArgs.date).eq("appointment_time", t).eq("status", "confirmed");
    const { data: blocked } = await admin.from("blocked_slots")
      .select("id").eq("business_id", businessId)
      .eq("slot_date", funcArgs.date).eq("slot_time", t);

    const isFree = (!booked?.length) && (!blocked?.length);
    if (isFree) {
      return { success: true, available: true, date: funcArgs.date, time: funcArgs.time, message: `${funcArgs.time} on ${funcArgs.date} is available!` };
    }
    const { data: db } = await admin.from("appointments")
      .select("appointment_time").eq("business_id", businessId)
      .eq("appointment_date", funcArgs.date).eq("status", "confirmed");
    const { data: bl } = await admin.from("blocked_slots")
      .select("slot_time").eq("business_id", businessId).eq("slot_date", funcArgs.date);
    const taken = new Set([
      ...(db || []).map((r: any) => r.appointment_time?.slice(0, 5)),
      ...(bl || []).map((r: any) => r.slot_time?.slice(0, 5)),
    ]);
    const free = ["09:00","10:00","11:00","12:00","14:00","15:00","16:00","17:00","18:00"]
      .filter(s => !taken.has(s)).slice(0, 4);
    return { success: true, available: false, date: funcArgs.date, time: funcArgs.time, alternatives: free, message: `${funcArgs.time} is taken. Available: ${free.join(", ") || "none that day"}` };
  }

  // create_booking
  if (funcName === "create_booking") {
    const cleanPhone = (funcArgs.customer_phone || "").replace(/\D/g, "");
    if (cleanPhone.length < 10) {
      return { success: false, message: "Invalid phone — need at least 10 digits" };
    }
    const callId = body.message?.call?.id || body.call?.id || null;

    // Normalize time format: HH:MM -> HH:MM:SS for PostgreSQL
    let formattedTime = funcArgs.time;
    if (formattedTime && formattedTime.length === 5 && /^\d{2}:\d{2}$/.test(formattedTime)) {
      formattedTime = formattedTime + ":00";
    }

    console.log(`[Vapi] create_booking: time=${funcArgs.time} -> ${formattedTime}`);

    const { data, error } = await admin.from("appointments").insert({
      business_id: businessId,
      chatbot_id: chatbotId,
      session_id: callId,
      customer_name: funcArgs.customer_name,
      customer_phone: cleanPhone,
      service_name: funcArgs.service,
      appointment_date: funcArgs.date,
      appointment_time: formattedTime,
      notes: funcArgs.notes || null,
      status: "confirmed",
      source: "voice",
    }).select().single();

    if (error) return { success: false, message: error.message };

    // Fire-and-forget WhatsApp notification to owner
    try {
      const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
      const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
      fetch(`${SUPABASE_URL}/functions/v1/send-whatsapp`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${SUPABASE_SERVICE_ROLE_KEY}` },
        body: JSON.stringify({ appointment_id: data.id, business_id: businessId }),
      }).catch(e => console.error("[Vapi] WhatsApp notification error:", e));
    } catch (e) { console.error("[Vapi] WhatsApp trigger error:", e); }

    return {
      success: true,
      booking_id: data.id.slice(0, 8).toUpperCase(),
      customer_name: funcArgs.customer_name,
      service: funcArgs.service,
      date: funcArgs.date,
      time: funcArgs.time,
      message: `Booking confirmed! ID: ${data.id.slice(0, 8).toUpperCase()}. ${funcArgs.customer_name}, ${funcArgs.service} on ${funcArgs.date} at ${funcArgs.time}.`,
    };
  }

  // get_bookings
  if (funcName === "get_bookings") {
    const cleanPhone = (funcArgs.phone || "").replace(/\D/g, "");
    const { data } = await admin.from("appointments")
      .select("*").eq("business_id", businessId).eq("customer_phone", cleanPhone)
      .in("status", ["confirmed", "pending"]).order("appointment_date").limit(5);
    if (!data?.length) {
      return { success: true, found: false, message: `No bookings found for ${funcArgs.phone}` };
    }
    return {
      success: true, found: true,
      bookings: data.map((b: any) => ({
        service: b.service_name, date: b.appointment_date, time: b.appointment_time, status: b.status,
      })),
    };
  }

  // check_order_status (Shopify)
  if (funcName === "check_order_status") {
    try {
      const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
      const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
      const res = await fetch(`${SUPABASE_URL}/functions/v1/shopify-orders`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${SUPABASE_SERVICE_ROLE_KEY}` },
        body: JSON.stringify({
          business_id: businessId,
          order_number: funcArgs.order_number || null,
          email: funcArgs.email || null,
          phone: funcArgs.phone || null,
        }),
      });
      const result = await res.json();
      return result;
    } catch (e: any) {
      return { success: false, message: "Could not check order status: " + e.message };
    }
  }

  return { success: false, message: "Unknown function: " + funcName };
}
