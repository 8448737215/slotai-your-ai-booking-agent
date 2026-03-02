import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.97.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const OPENROUTER_API_KEY = Deno.env.get("OPENROUTER_API_KEY")!;
const OPENAI_API_KEY = Deno.env.get("OPENAI_API_KEY")!;
const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

async function embedText(text: string): Promise<number[]> {
  const res = await fetch("https://api.openai.com/v1/embeddings", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${OPENAI_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ model: "text-embedding-3-small", input: text }),
  });
  const data = await res.json();
  return data.data?.[0]?.embedding || [];
}

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const { chatbot_id, messages, session_id, source_url } = await req.json();

    if (!chatbot_id || !messages?.length) {
      return new Response(JSON.stringify({ error: "chatbot_id and messages required" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const admin = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

    // Get chatbot config
    const { data: chatbot } = await admin
      .from("chatbots")
      .select("system_prompt, business_id")
      .eq("id", chatbot_id)
      .single();

    if (!chatbot) throw new Error("Chatbot not found");

    // Get user's last message for RAG
    const lastUserMsg = [...messages].reverse().find((m: any) => m.role === "user")?.content || "";

    // Embed and search for relevant context
    let context = "";
    try {
      const embedding = await embedText(lastUserMsg);
      if (embedding.length > 0) {
        const { data: docs } = await admin.rpc("match_documents", {
          query_embedding: JSON.stringify(embedding),
          chatbot_id_param: chatbot_id,
          match_count: 5,
          match_threshold: 0.4,
        });

        if (docs?.length) {
          context = "\n\nRelevant knowledge from website:\n" +
            docs.map((d: any) => d.content).join("\n---\n");
        }
      }
    } catch (e) {
      console.error("RAG search failed:", e);
    }

    // Build system message
    const systemPrompt = (chatbot.system_prompt || "You are a helpful AI assistant.") + context;

    // Stream from OpenRouter with model fallback chain
    const models = [
      "arcee-ai/trinity-large-preview:free",
    ];

    let orResponse: Response | null = null;
    for (const model of models) {
      console.log(`[Chat] Trying model: ${model}`);
      const resp = await fetch("https://openrouter.ai/api/v1/chat/completions", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${OPENROUTER_API_KEY}`,
          "Content-Type": "application/json",
          "X-Title": "SlotAI",
        },
        body: JSON.stringify({
          model,
          messages: [
            { role: "system", content: systemPrompt },
            ...messages,
          ],
          stream: true,
          temperature: 0.7,
          max_tokens: 600,
        }),
      });

      if (resp.ok) {
        console.log(`[Chat] ✓ Using model: ${model}`);
        orResponse = resp;
        break;
      } else {
        const errText = await resp.text();
        console.error(`[Chat] ${model} failed (${resp.status}): ${errText}`);
      }
    }

    if (!orResponse) {
      return new Response(JSON.stringify({ error: "AI model unavailable" }), {
        status: 502,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Save conversation and collect streamed response
    let convId: string | null = null;
    if (session_id) {
      try {
        const { data: conv } = await admin
          .from("conversations")
          .select("id")
          .eq("session_id", session_id)
          .single();

        if (conv) {
          convId = conv.id;
          await admin.from("conversations").update({
            updated_at: new Date().toISOString(),
            ...(source_url ? { source_url } : {}),
          }).eq("id", convId);
        } else {
          const { data: newConv } = await admin
            .from("conversations")
            .insert({ chatbot_id, session_id, source_url: source_url || null })
            .select("id")
            .single();
          convId = newConv!.id;
        }

        // Save user message
        await admin.from("messages").insert({
          conversation_id: convId,
          role: "user",
          content: lastUserMsg,
        });
      } catch (e) {
        console.error("Save conversation failed:", e);
      }
    }

    // Stream response to client while collecting full text for saving
    const originalBody = orResponse!.body!;
    const [streamForClient, streamForSave] = originalBody.tee();

    // Background task: collect full assistant response and save to DB
    const savePromise = (async () => {
      if (!convId) return;
      try {
        const reader = streamForSave.getReader();
        const decoder = new TextDecoder();
        let fullText = "";
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          const chunk = decoder.decode(value, { stream: true });
          const lines = chunk.split("\n");
          for (const line of lines) {
            if (!line.startsWith("data: ")) continue;
            const data = line.slice(6).trim();
            if (data === "[DONE]") continue;
            try {
              const parsed = JSON.parse(data);
              const delta = parsed.choices?.[0]?.delta?.content;
              if (delta) fullText += delta;
            } catch { }
          }
        }
        if (fullText) {
          await admin.from("messages").insert({
            conversation_id: convId,
            role: "assistant",
            content: fullText,
          });
          await admin.from("conversations").update({
            updated_at: new Date().toISOString(),
          }).eq("id", convId);
        }
      } catch (e) {
        console.error("Save assistant message failed:", e);
      }
    })();

    // Don't await savePromise — let it run in background
    // EdgeRuntime will keep the promise alive after response is sent
    savePromise.catch(e => console.error("Background save error:", e));

    return new Response(streamForClient, {
      headers: { ...corsHeaders, "Content-Type": "text/event-stream" },
    });
  } catch (e) {
    console.error("chat error:", e);
    return new Response(JSON.stringify({ error: (e as Error).message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
