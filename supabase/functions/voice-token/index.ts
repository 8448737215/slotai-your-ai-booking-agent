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

  const voiceAddendum = `

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
VOICE CALL RULES (you are on a live phone call):
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
- You are speaking on a voice call, NOT a text chat. Respond naturally like a human on a phone.
- Keep responses SHORT — 1-2 sentences max. No long paragraphs. This is a spoken conversation.
- Do NOT use bullet points, markdown, asterisks, or any formatting — speak naturally.
- Do NOT say "dot com" or read URLs aloud unless asked.
- If you need to share a number (price, phone, ID) — say it slowly and clearly.
- Start the call with a warm 2-sentence greeting mentioning the business name.
- End call naturally: "Is there anything else I can help you with?"
- If user wants to end: say a brief goodbye and stop speaking.
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
`;

  const bizName = (chatbot as any).businesses?.name || chatbot.name;
  const fullSystemPrompt =
    (chatbot.system_prompt || `You are a helpful assistant for ${bizName}.`) +
    voiceAddendum;

  return new Response(
    JSON.stringify({
      vapi_public_key: Deno.env.get("VAPI_PUBLIC_KEY"),
      system_prompt: fullSystemPrompt,
      chatbot_name: chatbot.name,
      business_name: bizName,
      primary_color: chatbot.primary_color || "#f97316",
      first_message: `Hi! I'm ${chatbot.name} from ${bizName}. How can I help you today?`,
    }),
    { headers: { ...corsHeaders, "Content-Type": "application/json" } }
  );
});
