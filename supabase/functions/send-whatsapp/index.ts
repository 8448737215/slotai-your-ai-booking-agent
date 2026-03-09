import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.97.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const { appointment_id, business_id } = await req.json();
    if (!appointment_id || !business_id) {
      return new Response(JSON.stringify({ error: "Missing appointment_id or business_id" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const admin = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    // Fetch business with whatsapp info
    const { data: biz, error: bizErr } = await admin
      .from("businesses")
      .select("name, whatsapp_number, whatsapp_connected")
      .eq("id", business_id)
      .single();

    if (bizErr || !biz) {
      console.log("[WhatsApp] Business not found:", business_id);
      return new Response(JSON.stringify({ skipped: true, reason: "Business not found" }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (!biz.whatsapp_connected || !biz.whatsapp_number) {
      console.log("[WhatsApp] Not connected for business:", business_id);
      return new Response(JSON.stringify({ skipped: true, reason: "WhatsApp not connected" }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Fetch appointment details
    const { data: appt, error: apptErr } = await admin
      .from("appointments")
      .select("*")
      .eq("id", appointment_id)
      .single();

    if (apptErr || !appt) {
      return new Response(JSON.stringify({ skipped: true, reason: "Appointment not found" }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Send via Twilio WhatsApp
    const accountSid = Deno.env.get("TWILIO_ACCOUNT_SID");
    const authToken = Deno.env.get("TWILIO_AUTH_TOKEN");
    const fromNumber = Deno.env.get("TWILIO_WHATSAPP_FROM");

    if (!accountSid || !authToken || !fromNumber) {
      console.log("[WhatsApp] Twilio credentials not configured");
      return new Response(JSON.stringify({ skipped: true, reason: "Twilio not configured" }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const toNumber = `whatsapp:${biz.whatsapp_number.startsWith("+") ? biz.whatsapp_number : "+" + biz.whatsapp_number}`;
    const from = `whatsapp:${fromNumber.startsWith("+") ? fromNumber : "+" + fromNumber}`;

    const message = `🗓️ *New Appointment Booked*\n\n` +
      `👤 Customer: ${appt.customer_name}\n` +
      `📱 Phone: ${appt.customer_phone || "N/A"}\n` +
      `💼 Service: ${appt.service_name || "General"}\n` +
      `📅 Date: ${appt.appointment_date}\n` +
      `⏰ Time: ${appt.appointment_time}\n` +
      `📝 Notes: ${appt.notes || "None"}\n` +
      `🔖 Source: ${appt.source || "chat"}\n\n` +
      `— ${biz.name} via SlotAI`;

    const twilioUrl = `https://api.twilio.com/2010-04-01/Accounts/${accountSid}/Messages.json`;
    const body = new URLSearchParams({
      To: toNumber,
      From: from,
      Body: message,
    });

    const twilioRes = await fetch(twilioUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
        Authorization: "Basic " + btoa(`${accountSid}:${authToken}`),
      },
      body: body.toString(),
    });

    const twilioData = await twilioRes.json();
    console.log("[WhatsApp] Twilio response:", JSON.stringify(twilioData).slice(0, 300));

    if (!twilioRes.ok) {
      return new Response(JSON.stringify({ success: false, error: twilioData.message || "Twilio error" }), {
        status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    return new Response(JSON.stringify({ success: true, sid: twilioData.sid }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (err: any) {
    console.error("[WhatsApp] Error:", err);
    return new Response(JSON.stringify({ error: err.message }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
