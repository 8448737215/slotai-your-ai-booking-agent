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
    const body = await req.json();
    const messageType = body.message?.type || body.type;

    console.log("[Vapi Webhook] Received:", messageType, JSON.stringify(body).slice(0, 500));

    // Handle function-call (tools during call)
    if (messageType === "function-call") {
      const funcName = body.message?.functionCall?.name || body.functionCall?.name;
      const funcArgs = body.message?.functionCall?.parameters || body.functionCall?.parameters || {};
      const metadata = body.message?.call?.metadata || body.call?.metadata || {};
      const chatbotId = metadata.chatbot_id;

      console.log(`[Vapi] Tool call: ${funcName}`, funcArgs);

      if (!chatbotId) {
        return new Response(JSON.stringify({ error: "Missing chatbot_id in metadata" }), {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      // Get business_id from chatbot
      const { data: chatbot } = await admin
        .from("chatbots")
        .select("business_id")
        .eq("id", chatbotId)
        .single();

      if (!chatbot) {
        return new Response(JSON.stringify({ result: "Chatbot not found" }), {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      const businessId = chatbot.business_id;
      let result = { success: false, message: "Unknown function" };

      // check_availability
      if (funcName === "check_availability") {
        const t = funcArgs.time?.length === 5 ? funcArgs.time + ":00" : funcArgs.time;
        const { data: booked } = await admin.from("appointments")
          .select("id")
          .eq("business_id", businessId)
          .eq("appointment_date", funcArgs.date)
          .eq("appointment_time", t)
          .eq("status", "confirmed");
        const { data: blocked } = await admin.from("blocked_slots")
          .select("id")
          .eq("business_id", businessId)
          .eq("slot_date", funcArgs.date)
          .eq("slot_time", t);

        const isFree = (!booked?.length) && (!blocked?.length);

        if (isFree) {
          result = { success: true, available: true, date: funcArgs.date, time: funcArgs.time, message: `${funcArgs.time} on ${funcArgs.date} is available!` } as any;
        } else {
          // Get alternatives
          const { data: db } = await admin.from("appointments")
            .select("appointment_time")
            .eq("business_id", businessId)
            .eq("appointment_date", funcArgs.date)
            .eq("status", "confirmed");
          const { data: bl } = await admin.from("blocked_slots")
            .select("slot_time")
            .eq("business_id", businessId)
            .eq("slot_date", funcArgs.date);
          const taken = new Set([
            ...(db || []).map((r: any) => r.appointment_time?.slice(0, 5)),
            ...(bl || []).map((r: any) => r.slot_time?.slice(0, 5)),
          ]);
          const free = ["09:00", "10:00", "11:00", "12:00", "14:00", "15:00", "16:00", "17:00", "18:00"]
            .filter(s => !taken.has(s)).slice(0, 4);
          result = { success: true, available: false, date: funcArgs.date, time: funcArgs.time, alternatives: free, message: `${funcArgs.time} is taken. Available: ${free.join(", ") || "none that day"}` } as any;
        }
      }

      // create_booking
      if (funcName === "create_booking") {
        const cleanPhone = (funcArgs.customer_phone || "").replace(/\D/g, "");
        if (cleanPhone.length < 10) {
          result = { success: false, message: "Invalid phone — need at least 10 digits" };
        } else {
          const callId = body.message?.call?.id || body.call?.id || null;

          // Create conversation for voice
          let conversationId: string | null = null;
          try {
            const { data: conv } = await admin.from("conversations").insert({
              chatbot_id: chatbotId,
              session_id: callId || `voice-${Date.now()}`,
              conversation_type: "voice",
              customer_name: funcArgs.customer_name,
              customer_phone: cleanPhone,
            }).select("id").single();
            conversationId = conv?.id || null;
          } catch (e) { console.error("Conv create:", e); }

          // Create appointment
          const { data, error } = await admin.from("appointments").insert({
            business_id: businessId,
            chatbot_id: chatbotId,
            session_id: callId,
            customer_name: funcArgs.customer_name,
            customer_phone: cleanPhone,
            service_name: funcArgs.service,
            appointment_date: funcArgs.date,
            appointment_time: funcArgs.time,
            notes: funcArgs.notes || null,
            status: "confirmed",
            source: "voice",
          }).select().single();

          if (error) {
            result = { success: false, message: error.message };
          } else {
            // Link conversation to appointment
            if (conversationId) {
              await admin.from("conversations").update({ appointment_id: data.id }).eq("id", conversationId);
            }
            result = {
              success: true,
              booking_id: data.id.slice(0, 8).toUpperCase(),
              customer_name: funcArgs.customer_name,
              service: funcArgs.service,
              date: funcArgs.date,
              time: funcArgs.time,
              message: `Booking request received! ID: ${data.id.slice(0, 8).toUpperCase()}. Team will confirm via ${cleanPhone}.`,
            } as any;
          }
        }
      }

      // get_bookings
      if (funcName === "get_bookings") {
        const cleanPhone = (funcArgs.phone || "").replace(/\D/g, "");
        const { data } = await admin.from("appointments")
          .select("*")
          .eq("business_id", businessId)
          .eq("customer_phone", cleanPhone)
          .in("status", ["confirmed", "pending"])
          .order("appointment_date")
          .limit(5);
        if (!data?.length) {
          result = { success: true, found: false, message: `No bookings found for ${funcArgs.phone}` } as any;
        } else {
          result = {
            success: true,
            found: true,
            bookings: data.map((b: any) => ({
              service: b.service_name,
              date: b.appointment_date,
              time: b.appointment_time,
              status: b.status,
            })),
          } as any;
        }
      }

      console.log(`[Vapi] Tool result:`, JSON.stringify(result).slice(0, 300));
      return new Response(JSON.stringify({ result: JSON.stringify(result) }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Handle end-of-call-report
    if (messageType === "end-of-call-report") {
      const report = body.message || body;
      const call = report.call || {};
      const metadata = call.metadata || {};
      const chatbotId = metadata.chatbot_id;

      console.log("[Vapi] End of call report for chatbot:", chatbotId);

      if (!chatbotId) {
        console.log("[Vapi] No chatbot_id in metadata, skipping");
        return new Response(JSON.stringify({ success: true }), {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      // Get business_id
      const { data: chatbot } = await admin
        .from("chatbots")
        .select("business_id")
        .eq("id", chatbotId)
        .single();

      if (!chatbot) {
        return new Response(JSON.stringify({ success: true, message: "Chatbot not found" }), {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      // Build transcript
      const messages = report.messages || report.transcript || [];
      let transcriptText = "";
      if (Array.isArray(messages)) {
        transcriptText = messages
          .filter((m: any) => m.role && m.message)
          .map((m: any) => `${m.role === "assistant" ? "AI" : "Customer"}: ${m.message}`)
          .join("\n");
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

      // Calculate duration
      const durationSeconds = Math.round((report.durationSeconds || report.duration || 0));

      // Extract caller number
      const callerNumber = call.customer?.number || report.phoneNumber || "Widget Call";

      // Save to call_logs
      const { error: logError } = await admin.from("call_logs").insert({
        business_id: chatbot.business_id,
        direction: call.type === "outboundPhoneCall" ? "outbound" : "inbound",
        caller_number: callerNumber,
        duration_seconds: durationSeconds,
        outcome,
        status: "completed",
        transcript: transcriptText,
        summary: report.summary || report.analysis?.summary || null,
        recording_url: report.recordingUrl || null,
        omnidim_call_id: call.id || null,
        extracted_data: {
          messages: messages.slice(0, 20), // Store first 20 messages
          endedReason: report.endedReason,
          analysis: report.analysis,
        },
      });

      if (logError) {
        console.error("[Vapi] Error saving call log:", logError);
      } else {
        console.log("[Vapi] Call log saved successfully");
      }

      // Update conversation if exists
      try {
        const callId = call.id;
        if (callId) {
          await admin.from("conversations")
            .update({
              conversation_type: "voice",
              duration_seconds: durationSeconds,
              status: "ended",
              updated_at: new Date().toISOString(),
            })
            .eq("session_id", callId);
        }
      } catch (e) { console.error("Update conv:", e); }

      return new Response(JSON.stringify({ success: true }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Handle other message types (assistant-request, etc.)
    if (messageType === "assistant-request") {
      // Return empty to use transient assistant config from widget
      return new Response(JSON.stringify({}), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    return new Response(JSON.stringify({ success: true }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });

  } catch (err: any) {
    console.error("[Vapi Webhook] Error:", err);
    return new Response(JSON.stringify({ error: err.message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
