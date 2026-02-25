import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.97.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const url = new URL(req.url);
    const chatbot_id = url.searchParams.get("chatbot_id");

    if (!chatbot_id) {
      return new Response(JSON.stringify({ error: "chatbot_id required" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const admin = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    const { data: chatbot } = await admin
      .from("chatbots")
      .select("status, total_pages, total_chunks, trained_at, system_prompt")
      .eq("id", chatbot_id)
      .single();

    const { data: pages } = await admin
      .from("scraped_pages")
      .select("url, title, word_count")
      .eq("chatbot_id", chatbot_id)
      .order("scraped_at", { ascending: true });

    const { data: sources } = await admin
      .from("training_sources")
      .select("*")
      .eq("chatbot_id", chatbot_id);

    return new Response(
      JSON.stringify({
        status: chatbot?.status || "untrained",
        total_pages: chatbot?.total_pages || 0,
        total_chunks: chatbot?.total_chunks || 0,
        trained_at: chatbot?.trained_at,
        has_prompt: !!chatbot?.system_prompt,
        pages: pages || [],
        sources: sources || [],
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (e) {
    console.error("training-status error:", e);
    return new Response(JSON.stringify({ error: (e as Error).message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
