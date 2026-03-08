import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const url = new URL(req.url);
    const chatbotId = url.searchParams.get("chatbot_id");

    if (!chatbotId) {
      return new Response(
        JSON.stringify({ error: "Missing chatbot_id" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    const { data: chatbot, error } = await supabase
      .from("chatbots")
      .select("name, system_prompt, primary_color, welcome_message, businesses(name)")
      .eq("id", chatbotId)
      .single();

    if (error || !chatbot) {
      return new Response(
        JSON.stringify({ error: "Chatbot not found" }),
        { status: 404, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const voiceRules = `

=== VOICE CALL MODE — FOLLOW STRICTLY ===
1. You are on a LIVE voice call. Respond in 1-2 SHORT sentences only.
2. NO bullet points, asterisks, markdown, or formatting of any kind.
3. Speak naturally and conversationally, like a human on a phone call.
4. Never read out URLs, long emails, or numbers unless asked.
5. For booking: ask ONE thing at a time. Service → Date → Time → Name → Mobile.
6. Confirm all details verbally before creating a booking.
7. If user wants to end, say a brief warm goodbye.
==========================================`;

    const bizName = (chatbot as any).businesses?.name || chatbot.name;
    const fullSystemPrompt =
      (chatbot.system_prompt || `You are a helpful assistant for ${bizName}.`) +
      voiceRules;

    const vapiPublicKey = Deno.env.get("VAPI_PUBLIC_KEY");
    const vapiAssistantId = Deno.env.get("VAPI_ASSISTANT_ID");

    if (!vapiPublicKey || !vapiAssistantId) {
      return new Response(
        JSON.stringify({ error: "Voice calling not configured. Missing VAPI_PUBLIC_KEY or VAPI_ASSISTANT_ID." }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    return new Response(
      JSON.stringify({
        vapiPublicKey,
        vapiAssistantId,
        systemPrompt: fullSystemPrompt,
        firstMessage: `Hi! I'm ${chatbot.name} from ${bizName}. How can I help you today?`,
        chatbotName: chatbot.name,
        businessName: bizName,
        primaryColor: chatbot.primary_color || "#f97316",
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (err: any) {
    return new Response(
      JSON.stringify({ error: err.message }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
