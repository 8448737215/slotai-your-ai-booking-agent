import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const body = await req.json();
    console.log("[voice-booking-proxy] Received:", JSON.stringify(body));

    // Vapi sends: { message: { type: 'tool-call', toolCallList: [...], call: { metadata } } }
    const message = body.message;
    const callMetadata = message?.call?.metadata || {};
    const chatbotId = callMetadata.chatbot_id;
    const sessionId = callMetadata.session_id || `voice_${Date.now()}`;

    // Handle Vapi tool-call formats
    let toolName: string | undefined;
    let toolParams: Record<string, any> = {};
    let toolCallId: string | undefined;

    if (message?.toolCallList?.length > 0) {
      // New Vapi format
      const tool = message.toolCallList[0];
      toolName = tool.function?.name;
      toolParams = tool.function?.arguments || {};
      toolCallId = tool.id;
    } else if (message?.functionCall) {
      // Old format
      toolName = message.functionCall.name;
      toolParams = message.functionCall.parameters || {};
    } else {
      console.log("[voice-booking-proxy] No tool call found");
      return new Response(
        JSON.stringify({ result: "No tool call found in request." }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    console.log("[voice-booking-proxy] Tool:", toolName, "Params:", toolParams);

    if (toolName !== "create_booking") {
      return new Response(
        JSON.stringify({ result: "Unknown tool: " + toolName }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Validate required fields
    const required = [
      "customer_name",
      "customer_mobile",
      "service",
      "booking_date",
      "booking_time",
    ];
    const missing = required.filter((f) => !toolParams[f]);
    if (missing.length > 0) {
      return new Response(
        JSON.stringify({
          result: `Please collect these details first: ${missing.join(", ")}`,
        }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    // Get chatbot's business_id
    const { data: chatbot, error: chatbotErr } = await supabase
      .from("chatbots")
      .select("business_id")
      .eq("id", chatbotId)
      .single();

    if (chatbotErr || !chatbot) {
      console.error("[voice-booking-proxy] Chatbot not found:", chatbotErr);
      return new Response(
        JSON.stringify({
          result: "Assistant configuration error. Please try again.",
        }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Upsert voice conversation record
    const { data: conv } = await supabase
      .from("conversations")
      .upsert(
        {
          chatbot_id: chatbotId,
          session_id: sessionId,
          source_url: callMetadata.source_url || "voice_call",
          conversation_type: "voice",
          customer_name: toolParams.customer_name,
          customer_phone: toolParams.customer_mobile,
        },
        { onConflict: "session_id" }
      )
      .select()
      .single();

    // Parse booking time (handle HH:MM format)
    let bookingTime = toolParams.booking_time;
    if (bookingTime && !bookingTime.includes(":")) {
      // Convert "1400" to "14:00"
      bookingTime =
        bookingTime.slice(0, 2) + ":" + bookingTime.slice(2);
    }

    // Create appointment (using appointments table, not bookings)
    const { data: booking, error } = await supabase
      .from("appointments")
      .insert({
        business_id: chatbot.business_id,
        chatbot_id: chatbotId,
        session_id: sessionId,
        customer_name: toolParams.customer_name,
        customer_phone: toolParams.customer_mobile,
        service_name: toolParams.service,
        appointment_date: toolParams.booking_date,
        appointment_time: bookingTime,
        notes: toolParams.notes || "Booked via voice call",
        status: "pending",
        source: "voice",
      })
      .select()
      .single();

    if (error || !booking) {
      console.error("[voice-booking-proxy] DB error:", error);
      return new Response(
        JSON.stringify({
          result:
            "Sorry, I could not create the booking right now. Please call back or book via our website.",
        }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    console.log("[voice-booking-proxy] Booking created:", booking.id);

    // Format time for speech
    const timeParts = bookingTime.split(":");
    let hour = parseInt(timeParts[0]);
    const mins = timeParts[1];
    const ampm = hour >= 12 ? "PM" : "AM";
    hour = hour % 12 || 12;
    const timeSpoken = `${hour}:${mins} ${ampm}`;

    // Response that AI will SPEAK to the customer
    const bookingRef = booking.id.slice(0, 8).toUpperCase();
    return new Response(
      JSON.stringify({
        result: `Your booking is confirmed! Booking reference is ${bookingRef}. ${toolParams.customer_name}, you are booked for ${toolParams.service} on ${toolParams.booking_date} at ${timeSpoken}. You will receive a confirmation on ${toolParams.customer_mobile} shortly. Is there anything else I can help you with?`,
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (err: any) {
    console.error("[voice-booking-proxy] Error:", err);
    // ALWAYS return 200 to Vapi — non-200 breaks the voice call
    return new Response(
      JSON.stringify({
        result:
          "A technical error occurred. Your booking could not be created. Please try again.",
      }),
      {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }
});
