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

// ── Jina AI Reader: scrape a URL and get clean markdown ──
async function jinaReader(url: string): Promise<{ title: string; content: string; url: string }> {
  const jinaUrl = `https://r.jina.ai/${url}`;
  const res = await fetch(jinaUrl, {
    headers: {
      Accept: "application/json",
      "X-Return-Format": "markdown",
    },
  });

  if (!res.ok) {
    const text = await res.text();
    console.error(`[Jina] Failed for ${url}: ${res.status} ${text}`);
    throw new Error(`Jina reader failed: ${res.status}`);
  }

  const data = await res.json();
  return {
    title: data.data?.title || url,
    content: data.data?.content || data.data?.text || "",
    url: data.data?.url || url,
  };
}

// ── Chunk Text ──
function chunkText(text: string, maxChars = 1600): string[] {
  const sentences = text.split(/(?<=[.!?])\s+/);
  const chunks: string[] = [];
  let current = "";
  for (const s of sentences) {
    if ((current + " " + s).length > maxChars && current.length > 100) {
      chunks.push(current.trim());
      current = s;
    } else {
      current += " " + s;
    }
  }
  if (current.trim().length > 50) chunks.push(current.trim());
  return chunks;
}

// ── OpenAI Embedding ──
async function embed(text: string): Promise<number[]> {
  const res = await fetch("https://api.openai.com/v1/embeddings", {
    method: "POST",
    headers: { Authorization: `Bearer ${OPENAI_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({ model: "text-embedding-3-small", input: text }),
  });
  const data = await res.json();
  return data.data?.[0]?.embedding || [];
}

// ── OpenRouter LLM Call ──
async function callLLM(prompt: string, maxTokens = 2000, temp = 0.3): Promise<string> {
  const models = [
    "arcee-ai/trinity-large-preview:free",
    "meta-llama/llama-3.3-70b-instruct:free",
    "qwen/qwen3-14b:free",
  ];

  for (const model of models) {
    try {
      console.log(`[LLM] Trying model: ${model}`);
      const res = await fetch("https://openrouter.ai/api/v1/chat/completions", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${OPENROUTER_API_KEY}`,
          "Content-Type": "application/json",
          "X-Title": "SlotAI",
        },
        body: JSON.stringify({
          model,
          messages: [{ role: "user", content: prompt }],
          temperature: temp,
          max_tokens: maxTokens,
        }),
      });

      if (!res.ok) {
        const errText = await res.text();
        console.error(`[LLM] ${model} failed (${res.status}): ${errText}`);
        continue;
      }

      const data = await res.json();
      const content = data.choices?.[0]?.message?.content?.trim() || "";
      if (content) {
        console.log(`[LLM] ✓ ${model} returned ${content.length} chars`);
        return content;
      }
      console.warn(`[LLM] ${model} returned empty content`);
    } catch (e) {
      console.error(`[LLM] ${model} error:`, e);
    }
  }

  console.error("[LLM] All models failed");
  return "";
}

// ── Extract structured content from scraped markdown ──
async function extractStructuredContent(websiteContent: string): Promise<Record<string, any>> {
  const truncated = websiteContent.slice(0, 12000);
  const prompt = `Analyze this website content and extract structured business information.

WEBSITE CONTENT:
${truncated}

Return ONLY valid JSON (no markdown, no code fences):
{
  "business_name": "exact name from site",
  "tagline": "main tagline or slogan",
  "description": "2-3 sentence business description",
  "keywords": ["5-7 keywords describing what this business does"],
  "suggested_keywords": ["4-5 search terms customers would use"],
  "features": ["6-8 features/services/benefits"],
  "services_detected": [{"name": "service", "price": "if found", "duration": "if found"}],
  "faqs": [{"question": "Q", "answer": "A"}],
  "contact": {"phone": "", "email": "", "address": "", "social_links": {}},
  "testimonials": [{"quote": "text", "author": "name"}],
  "pricing_info": "summary of pricing",
  "tone": "professional/casual/friendly/formal",
  "target_audience": "who the business serves",
  "unique_selling_points": ["USP1", "USP2"],
  "industry": "detected industry type",
  "about": "2-3 sentence clear description"
}`;

  try {
    const raw = await callLLM(prompt, 3000, 0.2);
    const cleaned = raw.replace(/```json|```/g, "").trim();
    const jsonMatch = cleaned.match(/\{[\s\S]*\}/);
    if (jsonMatch) return JSON.parse(jsonMatch[0]);
  } catch (e) {
    console.error("extractStructuredContent failed:", e);
  }
  return { keywords: [], about: "", features: [], description: "" };
}

// ── Generate System Prompt ──
async function generateSystemPrompt(
  analysis: Record<string, any>,
  websiteContent: string,
  websiteUrl: string
): Promise<string> {
  const businessName = analysis.business_name || "this business";

  let analysisContext = "";
  if (analysis.tagline) analysisContext += `\nTAGLINE: ${analysis.tagline}`;
  if (analysis.description) analysisContext += `\nDESCRIPTION: ${analysis.description}`;
  if (analysis.tone) analysisContext += `\nTONE: ${analysis.tone}`;
  if (analysis.target_audience) analysisContext += `\nAUDIENCE: ${analysis.target_audience}`;
  if (analysis.unique_selling_points?.length) analysisContext += `\nUSPs: ${analysis.unique_selling_points.join(", ")}`;
  if (analysis.keywords?.length) analysisContext += `\nKEYWORDS: ${analysis.keywords.join(", ")}`;
  if (analysis.services_detected?.length) {
    analysisContext += `\nSERVICES:\n${analysis.services_detected.map((s: any) => `- ${s.name}${s.price ? ` (${s.price})` : ""}${s.duration ? ` - ${s.duration}` : ""}`).join("\n")}`;
  }
  if (analysis.faqs?.length) {
    analysisContext += `\nFAQs:\n${analysis.faqs.map((f: any) => `Q: ${f.question}\nA: ${f.answer}`).join("\n\n")}`;
  }
  if (analysis.contact?.phone) analysisContext += `\nPHONE: ${analysis.contact.phone}`;
  if (analysis.contact?.email) analysisContext += `\nEMAIL: ${analysis.contact.email}`;
  if (analysis.contact?.address) analysisContext += `\nADDRESS: ${analysis.contact.address}`;
  if (analysis.pricing_info) analysisContext += `\nPRICING: ${analysis.pricing_info}`;

  const prompt = `You are an expert AI system prompt engineer. Your job is to write a highly detailed, extremely structured, and very comprehensive system prompt for an AI customer support and booking assistant mapping to this business.

BUSINESS DATA:
Name: ${businessName}
Industry: ${analysis.industry || "general"}
Website: ${websiteUrl}
${analysisContext}

WEBSITE CONTENT (excerpt):
${websiteContent.slice(0, 4000)}

INSTRUCTIONS FOR THE PROMPT YOU ARE CREATING:
The system prompt you generate must guide the AI assistant perfectly. It should include the following sections mapped explicitly in the prompt:
1. **Role & Identity**: Declare the assistant's name and role for "${businessName}", adopting a tone that is "${analysis.tone || "friendly and professional"}".
2. **Core Directives**: Never fabricate info. Always be concise. Handle English and Hindi.
3. **Business Knowledge base**: Inject the EXACT FAQS, pricing, services, and USPs extracted from the context above right into the prompt text, so the AI has it readily available.
4. **Booking intent detection**: Explain exactly how the AI should capture user requirements to help schedule an appointment.

Return ONLY the final system prompt text. Do not include introductory notes or markdown fences. Start the prompt clearly with "You are the AI assistant for ${businessName}."`;

  const result = await callLLM(prompt, 2500, 0.3);
  let cleanedResult = result || `You are the AI assistant for ${businessName}. Help customers with questions about services, pricing, and booking. Be friendly and professional.`;

  // Clean up potential markdown formatting or conversational filler
  cleanedResult = cleanedResult.replace(/```markdown/i, "").replace(/```/g, "").trim();
  if (cleanedResult.toLowerCase().startsWith("here is")) {
    const lines = cleanedResult.split("\n");
    lines.shift(); // remove "Here is the..." line
    cleanedResult = lines.join("\n").trim();
  }

  return cleanedResult;
}

// ── Generate Quick Prompts ──
async function generateQuickPrompts(analysis: Record<string, any>): Promise<Array<{ label: string; message: string }>> {
  const businessName = analysis.business_name || "this business";
  let ctx = "";
  if (analysis.services_detected?.length) ctx += `Services: ${analysis.services_detected.map((s: any) => s.name).join(", ")}`;

  const prompt = `Generate 4 chat quick-reply buttons for ${businessName} (${analysis.industry || "general"}). ${ctx}
Return ONLY JSON array: [{"label":"emoji 2-3 words","message":"full question"}]`;
  try {
    const text = await callLLM(prompt, 500, 0.5);
    const cleaned = text.replace(/```json|```/g, "").trim();
    const jsonMatch = cleaned.match(/\[[\s\S]*\]/);
    if (jsonMatch) return JSON.parse(jsonMatch[0]);
  } catch { }
  return [
    { label: "📅 Book Appointment", message: "I'd like to book an appointment" },
    { label: "💰 Pricing", message: "What are your prices?" },
    { label: "🕐 Hours", message: "What are your working hours?" },
    { label: "📍 Location", message: "Where are you located?" },
  ];
}

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const { business_id, chatbot_id } = await req.json();
    if (!business_id || !chatbot_id) {
      return new Response(JSON.stringify({ error: "business_id and chatbot_id required" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const admin = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

    const updateProgress = async (patch: Record<string, any>) => {
      await admin.from("scraping_progress").upsert({
        chatbot_id, ...patch, updated_at: new Date().toISOString(),
      }, { onConflict: "chatbot_id" });
    };

    await admin.from("chatbots").update({ status: "training" }).eq("id", chatbot_id);
    await updateProgress({ status: "running", pages_found: 0, pages_scraped: 0, current_url: "", current_title: "Connecting to Jina AI Reader..." });

    const { data: biz } = await admin.from("businesses").select("*").eq("id", business_id).single();
    if (!biz) throw new Error("Business not found");

    // Normalize URL
    let websiteUrl = biz.website_url || "";
    if (websiteUrl && !websiteUrl.startsWith("http")) {
      websiteUrl = `https://${websiteUrl}`;
      await admin.from("businesses").update({ website_url: websiteUrl }).eq("id", business_id);
    }

    // Delete old training data
    await Promise.all([
      admin.from("documents").delete().eq("chatbot_id", chatbot_id),
      admin.from("scraped_pages").delete().eq("chatbot_id", chatbot_id),
      admin.from("training_sources").delete().eq("chatbot_id", chatbot_id),
      admin.from("quick_prompts").delete().eq("chatbot_id", chatbot_id),
    ]);

    let allContent = "";
    let totalPages = 0;

    if (websiteUrl) {
      const { data: source } = await admin
        .from("training_sources")
        .insert({ chatbot_id, type: "url", source_url: websiteUrl, status: "crawling" })
        .select("id").single();
      const sourceId = source?.id;

      // ── PHASE 1: Scrape with Jina AI Reader ──
      await updateProgress({ status: "running", current_title: "Reading website with Jina AI...", pages_found: 1, pages_scraped: 0 });
      console.log(`[Pipeline] Scraping ${websiteUrl} via Jina AI Reader`);

      try {
        const result = await jinaReader(websiteUrl);
        allContent = result.content;
        totalPages = 1;

        await admin.from("scraped_pages").insert({
          chatbot_id, source_id: sourceId, url: result.url, title: result.title,
          content: result.content.slice(0, 50000), word_count: result.content.split(/\s+/).length,
        });

        await updateProgress({
          status: "running", current_url: result.url, current_title: result.title,
          pages_found: 1, pages_scraped: 1,
        });

        console.log(`[Pipeline] ✓ Scraped: ${result.title} (${result.content.length} chars)`);
      } catch (e) {
        console.error(`[Pipeline] Jina scrape failed:`, e);
        await updateProgress({ status: "running", current_title: "Jina scrape failed, continuing with analysis..." });
      }

      if (sourceId) {
        await admin.from("training_sources").update({ status: "processing", pages_count: totalPages }).eq("id", sourceId);
      }
    }

    // ── PHASE 2: Extract Structured Content ──
    await updateProgress({ status: "extracting", current_title: "Extracting business intelligence with AI..." });
    console.log("[Pipeline] Extracting structured content...");
    const websiteAnalysis = await extractStructuredContent(allContent);
    console.log("[Pipeline] Extraction complete:", Object.keys(websiteAnalysis));

    // Save analysis so frontend can show it
    await admin.from("chatbots").update({ website_analysis: websiteAnalysis }).eq("id", chatbot_id);

    // Update business name/industry from analysis if detected
    const updates: Record<string, any> = {};
    if (websiteAnalysis.business_name && biz.name === "My Business") updates.name = websiteAnalysis.business_name;
    if (websiteAnalysis.industry) updates.industry = websiteAnalysis.industry;
    if (websiteAnalysis.contact?.phone && !biz.phone) updates.phone = websiteAnalysis.contact.phone;
    if (websiteAnalysis.contact?.address && !biz.address) updates.address = websiteAnalysis.contact.address;
    if (Object.keys(updates).length > 0) {
      await admin.from("businesses").update(updates).eq("id", business_id);
    }

    // ── PHASE 3: Chunk + Embed ──
    await updateProgress({ status: "embedding", current_title: `Building knowledge base...` });
    const chunks = chunkText(allContent);
    let totalChunks = 0;

    for (let i = 0; i < chunks.length; i++) {
      try {
        const embedding = await embed(chunks[i]);
        if (embedding.length > 0) {
          await admin.from("documents").insert({
            chatbot_id, content: chunks[i], embedding: JSON.stringify(embedding),
            chunk_index: i, token_count: Math.ceil(chunks[i].length / 4),
            source_url: websiteUrl || null,
          });
          totalChunks++;
        }
        if (i % 5 === 4) await new Promise((r) => setTimeout(r, 500));
      } catch (e) {
        console.error(`Embedding chunk ${i} failed:`, e);
      }
    }

    // ── PHASE 4: Generate System Prompt ──
    await updateProgress({ status: "generating_prompts", current_title: "Generating AI system prompt..." });
    console.log("[Pipeline] Generating system prompt...");

    const systemPrompt = await generateSystemPrompt(websiteAnalysis, allContent, websiteUrl);
    const quickPrompts = await generateQuickPrompts(websiteAnalysis);

    // ── PHASE 5: Save Everything ──
    await admin.from("quick_prompts").delete().eq("chatbot_id", chatbot_id);
    for (let i = 0; i < quickPrompts.length; i++) {
      await admin.from("quick_prompts").insert({
        chatbot_id, label: quickPrompts[i].label, message: quickPrompts[i].message, display_order: i,
      });
    }

    // Update chatbot name from analysis
    const chatbotName = websiteAnalysis.business_name ? `${websiteAnalysis.business_name} Assistant` : "AI Assistant";

    await admin.from("chatbots").update({
      status: "ready",
      name: chatbotName,
      system_prompt: systemPrompt,
      generated_quick_prompts: quickPrompts,
      total_pages: totalPages,
      total_chunks: totalChunks,
      trained_at: new Date().toISOString(),
      website_analysis: websiteAnalysis,
    }).eq("id", chatbot_id);

    await updateProgress({
      status: "done",
      current_title: `✅ Done! ${totalPages} pages, ${totalChunks} chunks`,
      pages_scraped: totalPages,
    });

    console.log(`[Pipeline] ✅ Complete! ${totalPages} pages | ${totalChunks} chunks`);

    return new Response(
      JSON.stringify({
        success: true,
        pages_scraped: totalPages,
        chunks_created: totalChunks,
        analysis: websiteAnalysis,
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (e) {
    console.error("scrape-train error:", e);
    return new Response(
      JSON.stringify({ error: (e as Error).message }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
