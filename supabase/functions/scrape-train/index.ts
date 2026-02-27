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

// ── HTML Text Extraction ──
function extractText(html: string): { title: string; content: string } {
  const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  const ogTitle = html.match(/<meta[^>]*property=["']og:title["'][^>]*content=["']([^"']+)["']/i);
  const h1Match = html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i);
  const title = (ogTitle?.[1] || titleMatch?.[1] || h1Match?.[1] || "").replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();

  let cleaned = html
    .replace(/<script[\s\S]*?<\/script>/gi, "")
    .replace(/<style[\s\S]*?<\/style>/gi, "")
    .replace(/<nav[\s\S]*?<\/nav>/gi, "")
    .replace(/<footer[\s\S]*?<\/footer>/gi, "")
    .replace(/<header[\s\S]*?<\/header>/gi, "")
    .replace(/<noscript[\s\S]*?<\/noscript>/gi, "")
    .replace(/<aside[\s\S]*?<\/aside>/gi, "")
    .replace(/<form[\s\S]*?<\/form>/gi, "")
    .replace(/<!--[\s\S]*?-->/g, "");

  const content = cleaned
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"').replace(/&#39;/g, "'")
    .replace(/\s+/g, " ").trim().slice(0, 8000);

  return { title, content };
}

// ── Link Extraction ──
const SKIP_PATTERNS = ['.pdf','.jpg','.jpeg','.png','.gif','.svg','.css','.js','.ico','.woff','.mp4','.zip','/wp-admin','/wp-login','/login','/cart','/checkout','mailto:','tel:','javascript:','/cdn-cgi'];

function extractLinks(html: string, baseUrl: string): string[] {
  const links: string[] = [];
  const regex = /href=["']([^"']+)["']/gi;
  let match;
  const hostname = new URL(baseUrl).hostname.replace(/^www\./, "");

  while ((match = regex.exec(html)) !== null) {
    try {
      if (match[1].startsWith("#") || match[1].startsWith("javascript:")) continue;
      const resolved = new URL(match[1], baseUrl);
      const resolvedHost = resolved.hostname.replace(/^www\./, "");
      if (
        (resolvedHost === hostname || resolvedHost.endsWith("." + hostname)) &&
        !SKIP_PATTERNS.some(p => resolved.toString().toLowerCase().includes(p))
      ) {
        resolved.hash = "";
        // Strip tracking params
        ["utm_source","utm_medium","utm_campaign","fbclid","gclid"].forEach(p => resolved.searchParams.delete(p));
        links.push(resolved.toString().replace(/\/$/, ""));
      }
    } catch {}
  }
  return [...new Set(links)];
}

// ── Sitemap Discovery ──
async function getSitemapUrls(startUrl: string): Promise<string[]> {
  const urls: string[] = [];
  for (const path of ["/sitemap.xml", "/sitemap_index.xml", "/page-sitemap.xml"]) {
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 5000);
      const res = await fetch(new URL(path, startUrl).toString(), { signal: controller.signal });
      clearTimeout(timeout);
      const text = await res.text();
      const matches = text.matchAll(/<loc>\s*(https?:\/\/[^<]+)\s*<\/loc>/gi);
      for (const m of matches) {
        if (!SKIP_PATTERNS.some(p => m[1].toLowerCase().includes(p))) urls.push(m[1]);
      }
      if (urls.length > 0) break;
    } catch {}
  }
  return urls.slice(0, 50);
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

// ── Extract Structured Content (keywords, about, features) ──
async function extractStructuredContent(businessName: string, websiteContent: string): Promise<Record<string, any>> {
  const truncated = websiteContent.slice(0, 10000);
  const prompt = `Analyze this website content for "${businessName}" and extract structured info.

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
  "contact": {"phone": "", "email": "", "address": "", "social_links": {"facebook": "", "instagram": "", "twitter": "", "linkedin": ""}},
  "testimonials": [{"quote": "text", "author": "name"}],
  "pricing_info": "summary of pricing",
  "tone": "professional/casual/friendly/formal",
  "target_audience": "who the business serves",
  "unique_selling_points": ["USP1", "USP2"],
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
  return {
    keywords: [businessName],
    suggested_keywords: ["book appointment", "near me"],
    about: `${businessName} - professional services`,
    features: [],
    description: "",
  };
}

// ── Generate System Prompt ──
async function generateSystemPrompt(
  businessName: string, industry: string, phone: string, address: string,
  websiteUrl: string, servicesText: string, hoursText: string,
  websiteContent: string, analysis: Record<string, any>
): Promise<string> {
  let analysisContext = "";
  if (analysis.tagline) analysisContext += `\nTAGLINE: ${analysis.tagline}`;
  if (analysis.description) analysisContext += `\nDESCRIPTION: ${analysis.description}`;
  if (analysis.tone) analysisContext += `\nTONE: ${analysis.tone}`;
  if (analysis.target_audience) analysisContext += `\nAUDIENCE: ${analysis.target_audience}`;
  if (analysis.unique_selling_points?.length) analysisContext += `\nUSPs: ${analysis.unique_selling_points.join(", ")}`;
  if (analysis.keywords?.length) analysisContext += `\nKEYWORDS: ${analysis.keywords.join(", ")}`;
  if (analysis.services_detected?.length) {
    analysisContext += `\nDETECTED SERVICES:\n${analysis.services_detected.map((s: any) => `- ${s.name}${s.price ? ` (${s.price})` : ""}${s.duration ? ` - ${s.duration}` : ""}`).join("\n")}`;
  }
  if (analysis.faqs?.length) {
    analysisContext += `\nFAQs:\n${analysis.faqs.map((f: any) => `Q: ${f.question}\nA: ${f.answer}`).join("\n\n")}`;
  }
  if (analysis.contact?.phone) analysisContext += `\nWEBSITE PHONE: ${analysis.contact.phone}`;
  if (analysis.contact?.email) analysisContext += `\nWEBSITE EMAIL: ${analysis.contact.email}`;
  if (analysis.testimonials?.length) {
    analysisContext += `\nTESTIMONIALS:\n${analysis.testimonials.slice(0, 3).map((t: any) => `"${t.quote}" — ${t.author}`).join("\n")}`;
  }
  if (analysis.pricing_info) analysisContext += `\nPRICING: ${analysis.pricing_info}`;

  const prompt = `You are an expert AI system prompt engineer. Write a system prompt for an AI chatbot.

BUSINESS: ${businessName} (${industry})
PHONE: ${phone || "N/A"} | ADDRESS: ${address || "N/A"} | WEBSITE: ${websiteUrl}
SERVICES: ${servicesText || "See website"}
HOURS: ${hoursText || "See website"}
${analysisContext}

WEBSITE CONTENT:
${websiteContent.slice(0, 6000)}

The system prompt must:
1. Give AI identity as assistant for ${businessName}
2. Answer FAQs from detected list
3. Include service names, prices, durations
4. Use tone: ${analysis.tone || "friendly"}
5. Detect booking intent → "I'd love to help you book!"
6. Keep responses 2-3 sentences, warm and professional
7. Handle English and Hindi
8. Include contact details
9. NEVER fabricate info not in data

Return ONLY the prompt text. Start with "You are the AI assistant for ${businessName}."`;

  const result = await callLLM(prompt, 2500, 0.3);
  return result || `You are the AI assistant for ${businessName}. Help customers with questions about services, pricing, availability. Be friendly and professional.`;
}

// ── Generate Quick Prompts ──
async function generateQuickPrompts(businessName: string, industry: string, analysis: Record<string, any>): Promise<Array<{ label: string; message: string }>> {
  let ctx = "";
  if (analysis.services_detected?.length) ctx += `Services: ${analysis.services_detected.map((s: any) => s.name).join(", ")}`;
  if (analysis.faqs?.length) ctx += ` | FAQ topics: ${analysis.faqs.map((f: any) => f.question).slice(0, 3).join(", ")}`;

  const prompt = `Generate 4 chat quick-reply buttons for ${businessName} (${industry}). ${ctx}
Return ONLY JSON array: [{"label":"emoji 2-3 words","message":"full question"}]`;
  try {
    const text = await callLLM(prompt, 500, 0.5);
    const cleaned = text.replace(/```json|```/g, "").trim();
    const jsonMatch = cleaned.match(/\[[\s\S]*\]/);
    if (jsonMatch) return JSON.parse(jsonMatch[0]);
  } catch {}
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

    // Helper to update progress
    const updateProgress = async (patch: Record<string, any>) => {
      await admin.from("scraping_progress").upsert({
        chatbot_id, ...patch, updated_at: new Date().toISOString(),
      }, { onConflict: "chatbot_id" });
    };

    await admin.from("chatbots").update({ status: "training" }).eq("id", chatbot_id);
    await updateProgress({ status: "running", pages_found: 0, pages_scraped: 0, current_url: "", current_title: "Starting crawler..." });

    const { data: biz } = await admin.from("businesses").select("*").eq("id", business_id).single();
    if (!biz) throw new Error("Business not found");

    // CRITICAL FIX: normalize URL
    let websiteUrl = biz.website_url || "";
    if (websiteUrl && !websiteUrl.startsWith("http")) {
      websiteUrl = `https://${websiteUrl}`;
      await admin.from("businesses").update({ website_url: websiteUrl }).eq("id", business_id);
    }

    const { data: services } = await admin.from("services").select("*").eq("business_id", business_id);
    const { data: avail } = await admin.from("availability").select("*").eq("business_id", business_id);

    const DAYS = ["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"];
    const hoursText = (avail || []).filter((a: any) => a.is_active).map((a: any) => `${DAYS[a.day_of_week]}: ${a.start_time}–${a.end_time}`).join(", ");
    const servicesText = (services || []).map((s: any) => `• ${s.name} (${s.duration_minutes}min${s.price ? `, ₹${s.price}` : ""})`).join("\n");

    // Delete old training data
    await Promise.all([
      admin.from("documents").delete().eq("chatbot_id", chatbot_id),
      admin.from("scraped_pages").delete().eq("chatbot_id", chatbot_id),
      admin.from("training_sources").delete().eq("chatbot_id", chatbot_id),
      admin.from("quick_prompts").delete().eq("chatbot_id", chatbot_id),
    ]);

    let allContent = "";
    const scrapedPages: Array<{ url: string; title: string; content: string; wordCount: number }> = [];

    if (websiteUrl) {
      const { data: source } = await admin
        .from("training_sources")
        .insert({ chatbot_id, type: "url", source_url: websiteUrl, status: "crawling" })
        .select("id").single();
      const sourceId = source?.id;

      // Discover sitemap URLs first
      const sitemapUrls = await getSitemapUrls(websiteUrl);
      const visited = new Set<string>();
      const queue = [websiteUrl, ...sitemapUrls.filter(u => u !== websiteUrl)];
      const MAX_PAGES = 30;

      console.log(`[Scraper] Starting: ${websiteUrl} | queue: ${queue.length}`);

      while (queue.length > 0 && scrapedPages.length < MAX_PAGES) {
        const url = queue.shift()!;
        const normalized = url.replace(/\/$/, "");
        if (visited.has(normalized)) continue;
        visited.add(normalized);

        await updateProgress({
          status: "running",
          current_url: url,
          current_title: "Fetching...",
          pages_found: queue.length + scrapedPages.length,
          pages_scraped: scrapedPages.length,
        });

        try {
          const controller = new AbortController();
          const timeout = setTimeout(() => controller.abort(), 12000);
          const res = await fetch(url, {
            signal: controller.signal,
            headers: {
              "User-Agent": "Mozilla/5.0 (compatible; SlotAI-Bot/1.0; +https://slotai.in/bot)",
              "Accept": "text/html,application/xhtml+xml,*/*;q=0.8",
            },
          });
          clearTimeout(timeout);

          const ct = res.headers.get("content-type") || "";
          if (!ct.includes("text/html")) continue;

          const html = await res.text();
          const { title, content } = extractText(html);
          if (content.length < 100) continue;

          const wordCount = content.split(/\s+/).length;
          scrapedPages.push({ url, title, content, wordCount });
          console.log(`[Scraper] ✓ ${title || url} (${scrapedPages.length}/${MAX_PAGES})`);

          await admin.from("scraped_pages").insert({
            chatbot_id, source_id: sourceId, url, title, content, word_count: wordCount,
          });

          await updateProgress({
            status: "running",
            current_url: url,
            current_title: title || url,
            pages_found: queue.length + scrapedPages.length,
            pages_scraped: scrapedPages.length,
          });

          allContent += `\n=== ${title} (${url}) ===\n${content}\n`;

          // Discover links
          const links = extractLinks(html, url);
          for (const link of links) {
            const normLink = link.replace(/\/$/, "");
            if (!visited.has(normLink) && !queue.includes(link)) queue.push(link);
          }

          await new Promise((r) => setTimeout(r, 400));
        } catch (e) {
          console.warn(`[Scraper] Skip ${url}: ${(e as Error).message}`);
        }
      }

      if (sourceId) {
        await admin.from("training_sources").update({ status: "processing", pages_count: scrapedPages.length }).eq("id", sourceId);
      }
    }

    if (scrapedPages.length === 0 && websiteUrl) {
      console.warn("[Scraper] No pages scraped — site may block crawlers");
    }

    // ── PHASE 2: Extract Structured Content ──
    await updateProgress({ status: "extracting", current_title: "Extracting content with AI..." });
    console.log("[Pipeline] Extracting structured content...");
    const websiteAnalysis = await extractStructuredContent(biz.name, allContent);
    console.log("[Pipeline] Extraction complete:", Object.keys(websiteAnalysis));

    // Save analysis immediately so frontend can show the table
    await admin.from("chatbots").update({ website_analysis: websiteAnalysis }).eq("id", chatbot_id);

    // ── PHASE 3: Chunk + Embed ──
    await updateProgress({ status: "embedding", current_title: `Embedding ${scrapedPages.length} pages...` });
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

    // ── PHASE 4: Generate Prompts ──
    await updateProgress({ status: "generating_prompts", current_title: "Generating AI system prompt..." });
    console.log("[Pipeline] Generating system prompt...");

    const systemPrompt = await generateSystemPrompt(
      biz.name, biz.industry || "general", biz.phone || "", biz.address || "",
      websiteUrl, servicesText, hoursText, allContent, websiteAnalysis
    );

    const quickPrompts = await generateQuickPrompts(biz.name, biz.industry || "general", websiteAnalysis);

    // ── PHASE 5: Save Everything ──
    await admin.from("quick_prompts").delete().eq("chatbot_id", chatbot_id);
    for (let i = 0; i < quickPrompts.length; i++) {
      await admin.from("quick_prompts").insert({
        chatbot_id, label: quickPrompts[i].label, message: quickPrompts[i].message, display_order: i,
      });
    }

    await admin.from("chatbots").update({
      status: "ready",
      system_prompt: systemPrompt,
      generated_quick_prompts: quickPrompts,
      total_pages: scrapedPages.length,
      total_chunks: totalChunks,
      trained_at: new Date().toISOString(),
      website_analysis: websiteAnalysis,
    }).eq("id", chatbot_id);

    await updateProgress({
      status: "done",
      current_title: `✅ Done! ${scrapedPages.length} pages, ${totalChunks} chunks`,
      pages_scraped: scrapedPages.length,
    });

    console.log(`[Pipeline] ✅ Complete! ${scrapedPages.length} pages | ${totalChunks} chunks`);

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
    // Try to update progress on error
    try {
      const { business_id, chatbot_id } = await (e as any);
    } catch {}
    return new Response(
      JSON.stringify({ error: (e as Error).message }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
