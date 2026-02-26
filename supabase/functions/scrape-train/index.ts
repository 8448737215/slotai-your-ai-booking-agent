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

// Simple HTML text extractor
function extractText(html: string): { title: string; content: string } {
  const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  const title = titleMatch ? titleMatch[1].replace(/\s+/g, " ").trim() : "";

  let cleaned = html
    .replace(/<script[\s\S]*?<\/script>/gi, "")
    .replace(/<style[\s\S]*?<\/style>/gi, "")
    .replace(/<nav[\s\S]*?<\/nav>/gi, "")
    .replace(/<footer[\s\S]*?<\/footer>/gi, "")
    .replace(/<header[\s\S]*?<\/header>/gi, "")
    .replace(/<noscript[\s\S]*?<\/noscript>/gi, "")
    .replace(/<!--[\s\S]*?-->/g, "");

  const content = cleaned
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 8000);

  return { title, content };
}

// Extract internal links from HTML
function extractLinks(html: string, baseUrl: string): string[] {
  const links: string[] = [];
  const regex = /href=["']([^"']+)["']/gi;
  let match;
  const hostname = new URL(baseUrl).hostname.replace(/^www\./, "");

  while ((match = regex.exec(html)) !== null) {
    try {
      const resolved = new URL(match[1], baseUrl);
      const resolvedHost = resolved.hostname.replace(/^www\./, "");
      if (
        (resolvedHost === hostname || resolvedHost.endsWith("." + hostname)) &&
        !resolved.pathname.match(/\.(pdf|jpg|jpeg|png|gif|svg|css|js|ico|woff|mp4|zip)$/i) &&
        !resolved.pathname.includes("/wp-admin") &&
        !resolved.pathname.includes("/login")
      ) {
        resolved.hash = "";
        links.push(resolved.toString());
      }
    } catch {}
  }
  return [...new Set(links)];
}

// Chunk text into ~400 token segments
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

// Generate embedding via OpenAI
async function embed(text: string): Promise<number[]> {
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

// Call OpenRouter LLM
async function callLLM(prompt: string, maxTokens = 2000, temp = 0.3): Promise<string> {
  const res = await fetch("https://openrouter.ai/api/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${OPENROUTER_API_KEY}`,
      "Content-Type": "application/json",
      "X-Title": "SlotAI",
    },
    body: JSON.stringify({
      model: "tngtech/deepseek-r1t-chimera:free",
      messages: [{ role: "user", content: prompt }],
      temperature: temp,
      max_tokens: maxTokens,
    }),
  });
  const data = await res.json();
  return data.choices?.[0]?.message?.content?.trim() || "";
}

// NEW: Analyze website content for structured business intelligence
async function analyzeWebsiteContent(
  businessName: string,
  websiteContent: string
): Promise<Record<string, any>> {
  const truncated = websiteContent.slice(0, 10000);
  const prompt = `You are a website analysis expert. Analyze this website content and extract structured business data as JSON.

BUSINESS: ${businessName}

WEBSITE CONTENT:
${truncated}

Return ONLY valid JSON (no markdown, no code fences) with this structure:
{
  "business_name": "exact name found on site",
  "tagline": "main tagline or slogan",
  "description": "1-2 sentence business description",
  "keywords": ["keyword1", "keyword2", ...],
  "suggested_keywords": ["seo keyword suggestions based on content"],
  "features": ["feature or capability mentioned"],
  "services_detected": [{"name": "service name", "price": "price if found", "duration": "duration if found"}],
  "faqs": [{"question": "Q found on site", "answer": "A found on site"}],
  "contact": {"phone": "", "email": "", "address": "", "social_links": {"facebook": "", "instagram": "", "twitter": "", "linkedin": "", "youtube": ""}},
  "testimonials": [{"quote": "testimonial text", "author": "author name"}],
  "pricing_info": "summary of pricing found",
  "tone": "professional/casual/friendly/formal",
  "target_audience": "who the business serves",
  "unique_selling_points": ["USP1", "USP2"]
}

Extract as much as possible from the content. Use empty strings/arrays for data not found. Return ONLY the JSON.`;

  try {
    const raw = await callLLM(prompt, 3000, 0.2);
    // Clean potential markdown fences
    const cleaned = raw.replace(/```json|```/g, "").trim();
    const jsonMatch = cleaned.match(/\{[\s\S]*\}/);
    if (jsonMatch) return JSON.parse(jsonMatch[0]);
  } catch (e) {
    console.error("Website analysis failed:", e);
  }
  return {};
}

// Enhanced system prompt generation using analysis data
async function generateSystemPrompt(
  businessName: string,
  industry: string,
  phone: string,
  address: string,
  websiteUrl: string,
  servicesText: string,
  hoursText: string,
  websiteContent: string,
  analysis: Record<string, any>
): Promise<string> {
  // Build rich context from analysis
  let analysisContext = "";
  if (analysis && Object.keys(analysis).length > 0) {
    if (analysis.tagline) analysisContext += `\nTAGLINE: ${analysis.tagline}`;
    if (analysis.description) analysisContext += `\nDESCRIPTION: ${analysis.description}`;
    if (analysis.tone) analysisContext += `\nBUSINESS TONE: ${analysis.tone}`;
    if (analysis.target_audience) analysisContext += `\nTARGET AUDIENCE: ${analysis.target_audience}`;
    
    if (analysis.unique_selling_points?.length) {
      analysisContext += `\nUNIQUE SELLING POINTS:\n${analysis.unique_selling_points.map((u: string) => `- ${u}`).join("\n")}`;
    }
    if (analysis.keywords?.length) {
      analysisContext += `\nKEYWORDS TO USE NATURALLY: ${analysis.keywords.join(", ")}`;
    }
    if (analysis.services_detected?.length) {
      analysisContext += `\nDETECTED SERVICES FROM WEBSITE:\n${analysis.services_detected.map((s: any) => 
        `- ${s.name}${s.price ? ` (${s.price})` : ""}${s.duration ? ` - ${s.duration}` : ""}`
      ).join("\n")}`;
    }
    if (analysis.faqs?.length) {
      analysisContext += `\nFAQs FOUND ON WEBSITE:\n${analysis.faqs.map((f: any) => 
        `Q: ${f.question}\nA: ${f.answer}`
      ).join("\n\n")}`;
    }
    if (analysis.contact) {
      const c = analysis.contact;
      if (c.phone) analysisContext += `\nWEBSITE PHONE: ${c.phone}`;
      if (c.email) analysisContext += `\nWEBSITE EMAIL: ${c.email}`;
      if (c.address) analysisContext += `\nWEBSITE ADDRESS: ${c.address}`;
    }
    if (analysis.testimonials?.length) {
      analysisContext += `\nTESTIMONIALS:\n${analysis.testimonials.slice(0, 5).map((t: any) => 
        `"${t.quote}" — ${t.author}`
      ).join("\n")}`;
    }
    if (analysis.pricing_info) {
      analysisContext += `\nPRICING INFO: ${analysis.pricing_info}`;
    }
  }

  const prompt = `You are an expert AI assistant configurator. Generate a system prompt for an AI chatbot embedded on a business website.

BUSINESS: ${businessName} (${industry})
PHONE: ${phone || "N/A"}
ADDRESS: ${address || "N/A"}
WEBSITE: ${websiteUrl}

SERVICES (manually entered):
${servicesText || "See website"}

WORKING HOURS:
${hoursText || "See website"}
${analysisContext}

WEBSITE CONTENT (scraped):
${websiteContent.slice(0, 6000)}

Generate a comprehensive system prompt that:
1. Gives the AI a clear identity as assistant for ${businessName}
2. Instructs it to answer FAQs from the detected FAQ list above
3. Includes all detected service names, prices, and durations inline
4. Uses the business tone (${analysis.tone || "friendly and professional"})
5. Naturally incorporates the keywords in responses
6. References USPs and testimonials when relevant
7. Helps users book appointments and detects booking intent
8. Only answers about this business, be concise
9. Handles English and Hindi naturally
10. Includes all contact details found
11. If asked about pricing, provides the exact pricing info found

Return ONLY the system prompt text. Start with "You are the AI assistant for ${businessName}".`;

  const result = await callLLM(prompt, 2500, 0.3);
  return result || `You are the AI assistant for ${businessName}. Help customers with questions about services, pricing, availability. You can book appointments. Be friendly and professional.`;
}

// Generate quick prompts
async function generateQuickPrompts(
  businessName: string,
  industry: string,
  websiteContent: string,
  analysis: Record<string, any>
): Promise<Array<{ label: string; message: string }>> {
  let extraContext = "";
  if (analysis.services_detected?.length) {
    extraContext += `\nServices: ${analysis.services_detected.map((s: any) => s.name).join(", ")}`;
  }
  if (analysis.faqs?.length) {
    extraContext += `\nFAQ topics: ${analysis.faqs.map((f: any) => f.question).slice(0, 3).join(", ")}`;
  }

  const prompt = `Based on this business, generate 4 quick prompt buttons for a chat widget.
Business: ${businessName} (${industry})${extraContext}
Content: ${websiteContent.slice(0, 2000)}

Return ONLY a JSON array of objects with "label" (2-3 words with emoji) and "message" (full question).
Example: [{"label": "📅 Book Now", "message": "I'd like to book an appointment"}]`;

  try {
    const text = await callLLM(prompt, 500, 0.5);
    const cleaned = text.replace(/```json|```/g, "").trim();
    const jsonMatch = cleaned.match(/\[[\s\S]*\]/);
    if (jsonMatch) return JSON.parse(jsonMatch[0]);
  } catch (e) {
    console.error("Quick prompts generation failed:", e);
  }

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
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const admin = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

    await admin.from("chatbots").update({ status: "training" }).eq("id", chatbot_id);

    const { data: biz } = await admin.from("businesses").select("*").eq("id", business_id).single();
    if (!biz) throw new Error("Business not found");

    const { data: services } = await admin.from("services").select("*").eq("business_id", business_id);
    const { data: avail } = await admin.from("availability").select("*").eq("business_id", business_id);

    const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
    const hoursText = (avail || [])
      .filter((a: any) => a.is_active)
      .map((a: any) => `${DAYS[a.day_of_week]}: ${a.start_time}–${a.end_time}`)
      .join(", ");
    const servicesText = (services || [])
      .map((s: any) => `• ${s.name} (${s.duration_minutes}min${s.price ? `, ₹${s.price}` : ""})`)
      .join("\n");

    // Delete old training data
    await admin.from("documents").delete().eq("chatbot_id", chatbot_id);
    await admin.from("scraped_pages").delete().eq("chatbot_id", chatbot_id);
    await admin.from("training_sources").delete().eq("chatbot_id", chatbot_id);

    let allContent = "";
    const scrapedPages: Array<{ url: string; title: string; content: string; wordCount: number }> = [];

    if (biz.website_url) {
      const { data: source } = await admin
        .from("training_sources")
        .insert({ chatbot_id, type: "url", source_url: biz.website_url, status: "scraping" })
        .select("id")
        .single();

      const sourceId = source?.id;

      const visited = new Set<string>();
      const queue = [biz.website_url];
      const MAX_PAGES = 15;

      while (queue.length > 0 && scrapedPages.length < MAX_PAGES) {
        const url = queue.shift()!;
        if (visited.has(url)) continue;
        visited.add(url);

        try {
          const controller = new AbortController();
          const timeout = setTimeout(() => controller.abort(), 10000);
          const res = await fetch(url, {
            signal: controller.signal,
            headers: { "User-Agent": "SlotAI-Crawler/1.0", Accept: "text/html" },
          });
          clearTimeout(timeout);

          const ct = res.headers.get("content-type") || "";
          if (!ct.includes("text/html")) continue;

          const html = await res.text();
          const { title, content } = extractText(html);
          if (content.length < 100) continue;

          const wordCount = content.split(/\s+/).length;
          scrapedPages.push({ url, title, content, wordCount });

          await admin.from("scraped_pages").insert({
            chatbot_id, source_id: sourceId, url, title, content, word_count: wordCount,
          });

          allContent += `\n=== ${title} (${url}) ===\n${content}\n`;

          const links = extractLinks(html, url);
          for (const link of links) {
            if (!visited.has(link) && !queue.includes(link)) queue.push(link);
          }

          await new Promise((r) => setTimeout(r, 300));
        } catch (e) {
          console.warn(`Skip ${url}: ${(e as Error).message}`);
        }
      }

      if (sourceId) {
        await admin.from("training_sources")
          .update({ status: "trained", pages_count: scrapedPages.length })
          .eq("id", sourceId);
      }
    }

    // Chunk and embed
    const chunks = chunkText(allContent);
    let totalChunks = 0;

    for (let i = 0; i < chunks.length; i++) {
      try {
        const embedding = await embed(chunks[i]);
        if (embedding.length > 0) {
          await admin.from("documents").insert({
            chatbot_id, content: chunks[i], embedding: JSON.stringify(embedding),
            chunk_index: i, token_count: Math.ceil(chunks[i].length / 4),
            source_url: scrapedPages[0]?.url || null,
          });
          totalChunks++;
        }
        if (i % 5 === 4) await new Promise((r) => setTimeout(r, 500));
      } catch (e) {
        console.error(`Embedding chunk ${i} failed:`, e);
      }
    }

    // NEW: Analyze website content for structured data
    console.log("Analyzing website content...");
    const websiteAnalysis = await analyzeWebsiteContent(biz.name, allContent);
    console.log("Analysis complete:", Object.keys(websiteAnalysis));

    // Generate system prompt with analysis data
    const systemPrompt = await generateSystemPrompt(
      biz.name, biz.industry || "general", biz.phone || "", biz.address || "",
      biz.website_url || "", servicesText, hoursText, allContent, websiteAnalysis
    );

    // Generate quick prompts with analysis data
    const quickPrompts = await generateQuickPrompts(biz.name, biz.industry || "general", allContent, websiteAnalysis);

    // Save quick prompts
    await admin.from("quick_prompts").delete().eq("chatbot_id", chatbot_id);
    for (let i = 0; i < quickPrompts.length; i++) {
      await admin.from("quick_prompts").insert({
        chatbot_id, label: quickPrompts[i].label, message: quickPrompts[i].message, display_order: i,
      });
    }

    // Update chatbot with analysis data
    await admin.from("chatbots").update({
      status: "ready",
      system_prompt: systemPrompt,
      generated_quick_prompts: quickPrompts,
      total_pages: scrapedPages.length,
      total_chunks: totalChunks,
      trained_at: new Date().toISOString(),
      website_analysis: websiteAnalysis,
    }).eq("id", chatbot_id);

    return new Response(
      JSON.stringify({
        success: true,
        pages_scraped: scrapedPages.length,
        chunks_created: totalChunks,
        analysis_keys: Object.keys(websiteAnalysis),
        pages: scrapedPages.map((p) => ({ url: p.url, title: p.title, wordCount: p.wordCount })),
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
