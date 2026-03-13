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

    // Fetch business info
    const { data: biz, error: bizErr } = await admin
      .from("businesses")
      .select("name, whatsapp_number, whatsapp_connected, notification_email, user_id")
      .eq("id", business_id)
      .single();

    if (bizErr || !biz) {
      console.log("[Notify] Business not found:", business_id);
      return new Response(JSON.stringify({ skipped: true, reason: "Business not found" }), {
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

    // Determine email recipient
    let recipientEmail = biz.notification_email;
    if (!recipientEmail) {
      // Get user email from auth
      const { data: userData } = await admin.auth.admin.getUserById(biz.user_id);
      recipientEmail = userData?.user?.email;
    }

    if (!recipientEmail) {
      console.log("[Notify] No email found for business:", business_id);
      return new Response(JSON.stringify({ skipped: true, reason: "No notification email" }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Send email via Resend
    const resendKey = Deno.env.get("RESEND_API_KEY");
    if (!resendKey) {
      console.log("[Notify] RESEND_API_KEY not configured");
      return new Response(JSON.stringify({ skipped: true, reason: "Email service not configured" }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const emailHtml = `
      <div style="font-family: Inter, sans-serif; max-width: 500px; margin: 0 auto; padding: 24px;">
        <div style="background: #0a0a0a; color: white; padding: 20px 24px; border-radius: 16px 16px 0 0;">
          <h2 style="margin: 0; font-size: 18px;">🗓️ New Appointment Booked</h2>
          <p style="margin: 4px 0 0; font-size: 13px; opacity: 0.7;">${biz.name} via SlotAI</p>
        </div>
        <div style="border: 1px solid #e5e7eb; border-top: 0; padding: 24px; border-radius: 0 0 16px 16px;">
          <table style="width: 100%; font-size: 14px; border-collapse: collapse;">
            <tr><td style="padding: 8px 0; color: #6b7280;">Customer</td><td style="padding: 8px 0; font-weight: 600;">${appt.customer_name}</td></tr>
            <tr><td style="padding: 8px 0; color: #6b7280;">Phone</td><td style="padding: 8px 0; font-weight: 600;">${appt.customer_phone || "N/A"}</td></tr>
            <tr><td style="padding: 8px 0; color: #6b7280;">Service</td><td style="padding: 8px 0; font-weight: 600;">${appt.service_name || "General"}</td></tr>
            <tr><td style="padding: 8px 0; color: #6b7280;">Date</td><td style="padding: 8px 0; font-weight: 600;">${appt.appointment_date}</td></tr>
            <tr><td style="padding: 8px 0; color: #6b7280;">Time</td><td style="padding: 8px 0; font-weight: 600;">${appt.appointment_time}</td></tr>
            <tr><td style="padding: 8px 0; color: #6b7280;">Notes</td><td style="padding: 8px 0;">${appt.notes || "None"}</td></tr>
            <tr><td style="padding: 8px 0; color: #6b7280;">Source</td><td style="padding: 8px 0;">${appt.source || "chat"}</td></tr>
          </table>
        </div>
      </div>
    `;

    // Also build a WhatsApp-style plain text for future use
    const plainText = `🗓️ New Appointment Booked\n\n` +
      `👤 Customer: ${appt.customer_name}\n` +
      `📱 Phone: ${appt.customer_phone || "N/A"}\n` +
      `💼 Service: ${appt.service_name || "General"}\n` +
      `📅 Date: ${appt.appointment_date}\n` +
      `⏰ Time: ${appt.appointment_time}\n` +
      `📝 Notes: ${appt.notes || "None"}\n` +
      `🔖 Source: ${appt.source || "chat"}\n\n` +
      `— ${biz.name} via SlotAI`;

    const resendRes = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${resendKey}`,
      },
      body: JSON.stringify({
        from: "SlotAI <notifications@resend.dev>",
        to: [recipientEmail],
        subject: `🗓️ New Booking: ${appt.customer_name} — ${appt.appointment_date}`,
        html: emailHtml,
        text: plainText,
      }),
    });

    const resendData = await resendRes.json();
    console.log("[Notify] Resend response:", JSON.stringify(resendData).slice(0, 300));

    if (!resendRes.ok) {
      return new Response(JSON.stringify({ success: false, error: resendData.message || "Email error" }), {
        status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    return new Response(JSON.stringify({ success: true, method: "email", id: resendData.id }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (err: any) {
    console.error("[Notify] Error:", err);
    return new Response(JSON.stringify({ error: err.message }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
