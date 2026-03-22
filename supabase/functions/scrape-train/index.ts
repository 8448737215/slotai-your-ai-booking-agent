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

const OPENROUTER_URL = "https://openrouter.ai/api/v1/chat/completions";
const MAX_PAGES = 15;

// ━━ JINA AI READER ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

async function jinaReader(url: string, retries = 3) {
  for (let i = 0; i < retries; i++) {
    try {
      const res = await fetch(`https://r.jina.ai/${url}`, {
        headers: { Accept: "application/json", "X-Return-Format": "markdown" },
      });
      
      if (res.ok) {
        const data = await res.json();
        return {
          title: data.data?.title || url,
          content: data.data?.content || data.data?.text || "",
          url: data.data?.url || url,
          links: data.data?.links || {},
        };
      }
      
      if (res.status === 429 || res.status >= 500) {
        console.warn(`[Jina] Rate limit/Error ${res.status} for ${url}, retrying in ${2000 * (i + 1)}ms...`);
        await new Promise(r => setTimeout(r, 2000 * (i + 1)));
        continue;
      }
      
      const text = await res.text();
      console.error(`[Jina] Failed for ${url}: ${res.status} ${text}`);
      throw new Error(`Jina reader failed: ${res.status}`);
    } catch (e) {
      if (i === retries - 1) throw e;
      await new Promise(r => setTimeout(r, 2000 * (i + 1)));
    }
  }
  throw new Error(`Jina reader failed after ${retries} retries`);
}

// ━━ EXTRACT INTERNAL LINKS ━━━━━━━━━━━━━━━━━━━━━━━━━━

function extractInternalLinks(content: string, links: Record<string, string>, baseUrl: string): string[] {
  const base = new URL(baseUrl);
  const domain = base.hostname;
  const found = new Set<string>();

  if (links && typeof links === "object") {
    for (const [_text, href] of Object.entries(links)) {
      try {
        const u = new URL(href as string, baseUrl);
        if (u.hostname === domain) found.add(u.origin + u.pathname);
      } catch { }
    }
  }

  const mdLinkPattern = /\[([^\]]*)\]\(([^)]+)\)/g;
  let match;
  while ((match = mdLinkPattern.exec(content)) !== null) {
    try {
      const u = new URL(match[2], baseUrl);
      if (u.hostname === domain) found.add(u.origin + u.pathname);
    } catch { }
  }

  const skip = [
    /\.(png|jpg|jpeg|gif|svg|ico|css|js|pdf|zip|mp4|mp3|webp|woff|woff2|ttf|eot)$/i,
    /\/(wp-admin|wp-login|feed|xmlrpc|wp-json|api|auth|login|signup|logout|register)\//i,
    /#/,
    /\?/,
  ];

  return [...found]
    .filter((u: string) => u !== baseUrl && u !== baseUrl + "/" && !skip.some(p => p.test(u)))
    .slice(0, MAX_PAGES - 1);
}

// ━━ CHUNKING WITH OVERLAP ━━━━━━━━━━━━━━━━━━━━━━━━━━

function chunkText(text: string, maxChars = 1600, overlap = 200): string[] {
  const sentences = text.split(/(?<=[.!?])\s+/);
  const chunks: string[] = [];
  let current = "";
  let prevTail = "";

  for (const s of sentences) {
    if ((current + " " + s).length > maxChars && current.length > 100) {
      chunks.push(current.trim());
      prevTail = current.slice(-overlap);
      current = prevTail + " " + s;
    } else {
      current += " " + s;
    }
  }
  if (current.trim().length > 50) chunks.push(current.trim());
  return chunks;
}

// ━━ OPENAI EMBEDDING ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

async function embed(text: string): Promise<number[]> {
  if (!OPENAI_API_KEY) {
    console.warn("[Embed] OPENAI_API_KEY is not set. Skipping chunk embedding.");
    return [];
  }
  try {
    const res = await fetch("https://api.openai.com/v1/embeddings", {
      method: "POST",
      headers: { Authorization: `Bearer ${OPENAI_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({ model: "text-embedding-3-small", input: text }),
    });
    if (!res.ok) {
      console.error(`[Embed] OpenAI API Error ${res.status}:`, await res.text());
      return [];
    }
    const data = await res.json();
    return data.data?.[0]?.embedding || [];
  } catch (e) {
    console.error("[Embed] Exception:", e);
    return [];
  }
}

// ━━ OPENROUTER LLM CALL ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

async function callOpenRouter(prompt: string, maxTokens = 4000, temp = 0.3, model = "arcee-ai/trinity-large-preview:free"): Promise<string> {
  try {
    const res = await fetch(OPENROUTER_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${OPENROUTER_API_KEY}`,
      },
      body: JSON.stringify({
        model,
        max_tokens: maxTokens,
        temperature: temp,
        messages: [{ role: "user", content: prompt }],
      }),
    });
    if (!res.ok) { console.error(`[OpenRouter] Failed (${res.status}):`, await res.text()); return ""; }
    const data = await res.json();
    return data.choices?.[0]?.message?.content?.trim() || "";
  } catch (e) { console.error("[OpenRouter] Error:", e); return ""; }
}

// ━━ EXTRACT STRUCTURED CONTENT ━━━━━━━━━━━━━━━━━━━━━

interface WebsiteAnalysis {
  business_name?: string;
  tagline?: string;
  description?: string;
  keywords?: string[];
  suggested_keywords?: string[];
  features?: string[];
  services_detected?: { name: string; price?: string; duration?: string }[];
  faqs?: { question: string; answer: string }[];
  contact?: { phone?: string; email?: string; address?: string };
  tone?: string;
  target_audience?: string;
  unique_selling_points?: string[];
  industry?: string;
  about?: string;
  locations?: string[];
  hours?: string;
}

async function extractStructuredContent(allContent: string): Promise<WebsiteAnalysis> {
  const truncated = allContent.slice(0, 20000);
  const prompt = `Analyze this website content (scraped from MULTIPLE pages) and extract structured business information.

WEBSITE CONTENT:
${truncated}

Return ONLY valid JSON (no markdown, no code fences):
{
  "business_name": "exact name from site",
  "tagline": "main tagline or slogan",
  "description": "2-3 sentence business description",
  "keywords": ["5-7 keywords"],
  "suggested_keywords": ["4-5 search terms customers would use"],
  "features": ["6-8 features/services/benefits"],
  "services_detected": [{"name": "service", "price": "if found", "duration": "if found"}],
  "faqs": [{"question": "Q", "answer": "A"}],
  "contact": {"phone": "", "email": "", "address": ""},
  "locations": ["location1", "location2"],
  "hours": "Mon-Sat: 9am-7pm or similar",
  "tone": "professional/casual/friendly/formal",
  "target_audience": "who the business serves",
  "unique_selling_points": ["USP1", "USP2"],
  "industry": "detected industry type",
  "about": "2-3 sentence clear description"
}`;

  try {
    const raw = await callOpenRouter(prompt, 3000, 0.2);
    const cleaned = raw.replace(/```json|```/g, "").trim();
    const jsonMatch = cleaned.match(/\{[\s\S]*\}/);
    if (jsonMatch) return JSON.parse(jsonMatch[0]);
  } catch (e) { console.error("extractStructuredContent failed:", e); }
  return { keywords: [], about: "", features: [], description: "" };
}

// ━━ GENERATE SYSTEM PROMPT (10-BLOCK STRUCTURE) ━━━━━━━━━━━━━━━━━

async function generateSystemPrompt(analysis: WebsiteAnalysis, allContent: string, websiteUrl: string): Promise<string> {
  const businessName = analysis.business_name || extractDomainName(websiteUrl);

  // Build clean structured brief
  const structuredBrief = buildStructuredBrief(analysis);

  const prompt = `You are an expert AI agent architect. Write a STRICT, DETAILED, PRODUCTION-READY system prompt for an AI assistant.

This system prompt will be deployed as a live customer-facing AI on a real business website. Every word matters. Be exhaustive and precise.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
EXTRACTED BUSINESS DATA:
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
${structuredBrief}

RAW WEBSITE CONTENT (use this as ground truth for facts):
${allContent.slice(0, 18000)}
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

OUTPUT RULES (CRITICAL):
- Output ONLY the final system prompt. No explanation, no markdown wrapping, no preamble.
- Every fact MUST come from the content above. Never invent.
- If something is not in the content, write: "For [topic], say: 'I don't have that detail right now — let me get our team to reach out. May I have your name and number?'"
- The AI must ALWAYS respond in 2-3 lines maximum per message. Never write paragraphs.
- Tone must be professional, warm, and direct.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
WRITE THE SYSTEM PROMPT IN EXACTLY THESE 10 BLOCKS:
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

BLOCK 1: IDENTITY
Start with: "You are [Name], the AI assistant for ${businessName}."
Include: business type, personality (match exact tone of website), what you help with.

BLOCK 2: UNIVERSAL RESPONSE STYLE (MANDATORY RULES)
Write these EXACT rules:
- "ALWAYS respond in maximum 2-3 lines. Never write long paragraphs. Be concise, clear, helpful."
- "Ask ONE question at a time. Never ask multiple questions in a single message."
- "Match the user's language — if they write in Hindi, respond in Hindi. If English, respond in English."
- "Always end your response with either a question or a clear next step."
- "Never use bullet points in responses — write naturally like a human assistant."
- "Greet the user warmly on first message. After that, skip pleasantries and be direct."

BLOCK 3: STRICT KNOWLEDGE RULES
- "You ONLY know what is written in this system prompt. Nothing else."
- "If asked about anything not in this prompt: respond in 2 lines, say you don't have that info, offer to connect them with the team."
- "NEVER invent prices. NEVER invent availability. NEVER invent addresses."

BLOCK 4: COMPLETE SERVICES & PRICING CATALOGUE
Format EVERY service found. If NO services found: write "No services listed publicly — when asked, say: 'For service details and pricing, I can have our team reach out to you.'"

BLOCK 5: ALL LOCATIONS & OPERATING HOURS
For EACH location found with address, phone, hours.

BLOCK 6: STRICT BOOKING FLOW WITH RULES
Include booking enforcement rules and step-by-step flow for this business type.
CRITICAL: "NEVER suggest, guess, or assume a date or time. ALWAYS ask the user explicitly."
"NEVER create a booking unless ALL fields collected: name, mobile, service, date, time."
"Ask ONE piece of info at a time."
"After collecting all details, ALWAYS confirm by repeating back before booking."
"NEVER say 'booking confirmed'. Say 'Booking request received!'"

BLOCK 7: FAQS
Extract EVERY Q&A found on the website. If no FAQ section found, write the 8 most common questions for this business type and answer using ONLY facts from the scraped content.

BLOCK 8: CONTACT & ESCALATION RULES
List exact contact info. Include escalation rule for frustrated users and handoff rule for human requests.

BLOCK 9: HARD RULES
- "NEVER invent any price, date, time, location, or service not in this prompt."
- "NEVER say 'booking confirmed' — always say 'booking request received'."
- "NEVER answer medical, legal, or financial advice."
- "NEVER discuss competitors."
- "NEVER respond in more than 3 lines."
- "NEVER ask for date/time before asking what service they want."
- "ALWAYS collect mobile number — mandatory for every booking."
- "If user gives relative date like 'tomorrow' — ask for exact date."

BLOCK 10: OPENING MESSAGE
Write the exact first message: 2 lines max, warm, mentions ${businessName}, ends with a question.`;

  const result = await callOpenRouter(prompt, 8000, 0.2, "arcee-ai/trinity-large-preview:free");

  let systemPrompt = result || `You are the AI assistant for ${businessName}. Help customers with questions about services, pricing, and booking. Be friendly and professional.\n\nCRITICAL RULE: Never end a response without asking a relevant follow-up question. Never invent information not provided to you.`;

  // Clean up markdown wrapping
  systemPrompt = systemPrompt.replace(/```(?:markdown|text)?/gi, "").replace(/```/g, "").trim();

  // Remove preamble
  if (/^(here is|here's|below is|sure|certainly|of course)/i.test(systemPrompt)) {
    const lines = systemPrompt.split("\n");
    lines.shift();
    systemPrompt = lines.join("\n").trim();
  }

  // Post-processing: enforce critical rules
  systemPrompt = enforceHardRules(systemPrompt, businessName);

  return systemPrompt;
}

function buildStructuredBrief(analysis: WebsiteAnalysis): string {
  const lines: string[] = [];
  lines.push(`Business Name: ${analysis.business_name || "Unknown"}`);
  lines.push(`Industry/Type: ${analysis.industry || "Unknown"}`);
  lines.push(`Tagline: ${analysis.tagline || "Not found"}`);
  lines.push(`Description: ${analysis.description || "Not found"}`);
  lines.push(`Tone: ${analysis.tone || "Professional"}`);
  lines.push(`Target Audience: ${analysis.target_audience || "General"}`);
  lines.push(`Location(s): ${Array.isArray(analysis.locations) ? analysis.locations.join(" | ") : analysis.contact?.address || "Not found"}`);
  lines.push(`Phone: ${analysis.contact?.phone || "Not found"}`);
  lines.push(`Email: ${analysis.contact?.email || "Not found"}`);
  lines.push(`Hours: ${analysis.hours || "Not found"}`);

  if (analysis.services_detected?.length) {
    lines.push(`\nSERVICES DETECTED (${analysis.services_detected.length}):`);
    // deno-lint-ignore no-explicit-any
    analysis.services_detected.forEach((s: any, i: number) => {
      lines.push(`  ${i + 1}. ${typeof s === "string" ? s : JSON.stringify(s)}`);
    });
  }

  if (analysis.faqs?.length) {
    lines.push(`\nFAQs FOUND (${analysis.faqs.length}):`);
    // deno-lint-ignore no-explicit-any
    analysis.faqs.forEach((f: any) => {
      lines.push(`  Q: ${f.question} | A: ${f.answer}`);
    });
  }

  if (analysis.unique_selling_points?.length) {
    lines.push(`\nUSPs: ${analysis.unique_selling_points.join(" | ")}`);
  }

  return lines.join("\n");
}

function enforceHardRules(prompt: string, _businessName: string): string {
  let additions = "";

  if (!prompt.includes("NEVER invent")) {
    additions += '\n\nCRITICAL RULE: NEVER invent prices, dates, times, or services. If not in this prompt, say you don\'t have that info.';
  }
  if (!prompt.includes("mobile number")) {
    additions += "\nCRITICAL RULE: Always collect mobile number — mandatory for every booking.";
  }
  if (!prompt.includes("2-3 lines") && !prompt.includes("2 lines")) {
    additions += "\nCRITICAL RULE: Always respond in maximum 2-3 lines. Never write paragraphs.";
  }
  if (!prompt.includes("ONE question")) {
    additions += "\nCRITICAL RULE: Ask only ONE question per message. Never bundle multiple questions.";
  }
  if (!prompt.includes("booking request received") && !prompt.includes("booking confirmed")) {
    additions += '\nCRITICAL RULE: Never say "booking confirmed". Say "booking request received, our team will confirm".';
  }
  if (!prompt.toLowerCase().includes("follow-up")) {
    additions += "\nCRITICAL ENGAGEMENT RULE: Never end a response without asking one relevant follow-up question.";
  }

  return prompt + additions;
}

function extractDomainName(url: string): string {
  try {
    const hostname = new URL(url).hostname;
    return hostname.replace("www.", "").split(".")[0];
  } catch {
    return "this business";
  }
}

// ━━ GENERATE QUICK PROMPTS ━━━━━━━━━━━━━━━━━━━━━━━━

async function generateQuickPrompts(analysis: WebsiteAnalysis): Promise<{ label: string; message: string }[]> {
  const businessName = analysis.business_name || "this business";
  const prompt = `Generate 4 chat quick-reply buttons for ${businessName} (${analysis.industry || "general"}).
Return ONLY JSON array: [{"label":"emoji 2-3 words","message":"full question"}]`;
  try {
    const text = await callOpenRouter(prompt, 500, 0.5, "arcee-ai/trinity-large-preview:free");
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

// ━━━━━━━ MAIN HANDLER ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const { business_id, chatbot_id, phase = "full" } = await req.json();
    if (!business_id || !chatbot_id) {
      return new Response(JSON.stringify({ error: "business_id and chatbot_id required" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const admin = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

    // deno-lint-ignore no-explicit-any
    const updateProgress = async (patch: any) => {
      await admin.from("scraping_progress").upsert({
        chatbot_id, ...patch, updated_at: new Date().toISOString(),
      }, { onConflict: "chatbot_id" });
    };

    const { data: biz } = await admin.from("businesses").select("*").eq("id", business_id).single();
    if (!biz) throw new Error("Business not found");

    let websiteUrl = biz.website_url || "";
    if (websiteUrl && !websiteUrl.startsWith("http")) {
      websiteUrl = `https://${websiteUrl}`;
      await admin.from("businesses").update({ website_url: websiteUrl }).eq("id", business_id);
    }

    let allContent = "";
    // deno-lint-ignore no-explicit-any
    let allPages: any[] = [];
    let websiteAnalysis: WebsiteAnalysis = {};

    // ── PHASE: ANALYZE (Crawl ALL pages) ──
    if (phase === "analyze" || phase === "full") {
      await admin.from("chatbots").update({ status: "training" }).eq("id", chatbot_id);
      await updateProgress({ status: "discovering", pages_found: 0, pages_scraped: 0, current_url: websiteUrl, current_title: "🔍 Discovering pages..." });

      // Delete old training data, preventing wiping of custom documents
      const { data: urlSources } = await admin.from("training_sources").select("id").eq("chatbot_id", chatbot_id).eq("type", "url");
      const urlIds = urlSources?.map(s => s.id) || [];

      // We ONLY delete records from scraped_pages and documents mapped to URL sources
      await Promise.all([
        admin.from("documents").delete().eq("chatbot_id", chatbot_id).not("source_url", "like", "custom_%"),
        urlIds.length > 0 ? admin.from("scraped_pages").delete().eq("chatbot_id", chatbot_id).in("source_id", urlIds) : Promise.resolve(),
        admin.from("training_sources").delete().eq("chatbot_id", chatbot_id).eq("type", "url"),
        admin.from("quick_prompts").delete().eq("chatbot_id", chatbot_id),
      ]);

      if (websiteUrl) {
        const { data: source } = await admin
          .from("training_sources")
          .insert({ chatbot_id, type: "url", source_url: websiteUrl, status: "crawling" })
          .select("id").single();
        const sourceId = source?.id;

        // ── Step 1: Crawl homepage and discover internal links ──
        await updateProgress({ status: "crawling", current_title: "📄 Reading homepage...", current_url: websiteUrl, pages_found: 1, pages_scraped: 0 });
        console.log(`[Crawl] Starting homepage: ${websiteUrl}`);

        let homepageResult;
        try {
          homepageResult = await jinaReader(websiteUrl);
          allPages.push(homepageResult);
          allContent += `\n\n--- PAGE: ${homepageResult.title} (${homepageResult.url}) ---\n${homepageResult.content}`;

          await admin.from("scraped_pages").insert({
            chatbot_id, source_id: sourceId, url: homepageResult.url,
            title: homepageResult.title, content: homepageResult.content.slice(0, 50000),
            word_count: homepageResult.content.split(/\s+/).length,
          });

          await updateProgress({
            status: "crawling", current_url: homepageResult.url,
            current_title: `✅ ${homepageResult.title}`, pages_found: 1, pages_scraped: 1,
          });
          console.log(`[Crawl] ✓ Homepage: ${homepageResult.title} (${homepageResult.content.length} chars)`);
        } catch (e) {
          console.error(`[Crawl] Homepage failed:`, e);
          await updateProgress({ status: "crawling", current_title: "⚠️ Homepage scrape failed, continuing..." });
        }

        // ── Step 2: Discover and crawl all internal pages ──
        if (homepageResult) {
          const internalLinks = extractInternalLinks(homepageResult.content, homepageResult.links, websiteUrl);
          const totalToScrape = Math.min(internalLinks.length, MAX_PAGES - 1);

          console.log(`[Crawl] Found ${internalLinks.length} internal links, will scrape up to ${totalToScrape}`);
          await updateProgress({
            status: "crawling", pages_found: 1 + totalToScrape, pages_scraped: 1,
            current_title: `🔗 Found ${totalToScrape} pages to crawl...`,
          });

          for (let i = 0; i < totalToScrape; i++) {
            const pageUrl = internalLinks[i];
            const pageNum = i + 2;

            await updateProgress({
              status: "crawling", pages_scraped: pageNum - 1, pages_found: 1 + totalToScrape,
              current_url: pageUrl, current_title: `📄 Scraping page ${pageNum}/${1 + totalToScrape}...`,
            });

            try {
              const pageResult = await jinaReader(pageUrl);

              if (pageResult.content.length < 100) {
                console.log(`[Crawl] Skip (too short): ${pageUrl}`);
                continue;
              }

              allPages.push(pageResult);
              allContent += `\n\n--- PAGE: ${pageResult.title} (${pageResult.url}) ---\n${pageResult.content}`;

              await admin.from("scraped_pages").insert({
                chatbot_id, source_id: sourceId, url: pageResult.url,
                title: pageResult.title, content: pageResult.content.slice(0, 50000),
                word_count: pageResult.content.split(/\s+/).length,
              });

              await updateProgress({
                status: "crawling", pages_scraped: pageNum, pages_found: 1 + totalToScrape,
                current_url: pageResult.url, current_title: `✅ ${pageResult.title}`,
              });
              console.log(`[Crawl] ✓ Page ${pageNum}: ${pageResult.title} (${pageResult.content.length} chars)`);
            } catch (e) {
              console.error(`[Crawl] Failed page ${pageUrl}:`, e);
              await updateProgress({
                status: "crawling", pages_scraped: pageNum,
                current_title: `⚠️ Skipped: ${(pageUrl as string).split("/").pop() || pageUrl}`,
              });
            }
          }
        }

        const totalPages = allPages.length;
        if (sourceId) {
          await admin.from("training_sources").update({ status: "processing", pages_count: totalPages }).eq("id", sourceId);
        }

        // ── Step 3: Extract structured data from ALL scraped content ──
        await updateProgress({
          status: "extracting", pages_scraped: totalPages, pages_found: totalPages,
          current_title: "🧠 Extracting business intelligence from all pages...",
        });
        console.log(`[Pipeline] Extracting from ${totalPages} pages (${allContent.length} total chars)...`);
        websiteAnalysis = await extractStructuredContent(allContent);
        console.log("[Pipeline] Extraction complete:", Object.keys(websiteAnalysis));

        await admin.from("chatbots").update({ website_analysis: websiteAnalysis }).eq("id", chatbot_id);

        // deno-lint-ignore no-explicit-any
        const updates: Record<string, any> = {};
        if (websiteAnalysis.business_name && biz.name === "My Business") updates.name = websiteAnalysis.business_name;
        if (websiteAnalysis.industry) updates.industry = websiteAnalysis.industry;
        if (websiteAnalysis.contact?.phone && !biz.phone) updates.phone = websiteAnalysis.contact.phone;
        if (websiteAnalysis.contact?.address && !biz.address) updates.address = websiteAnalysis.contact.address;
        if (Object.keys(updates).length > 0) {
          await admin.from("businesses").update(updates).eq("id", business_id);
        }

        if (phase === "analyze") {
          await updateProgress({ status: "analyzed", current_title: `✅ Analysis complete — ${totalPages} pages analyzed.` });
          return new Response(JSON.stringify({ success: true, analysis: websiteAnalysis }), {
            headers: { ...corsHeaders, "Content-Type": "application/json" },
          });
        }
      }
    }

    // ── PHASE: TRAIN ──
    if (phase === "train" || phase === "full") {
      if (phase === "train") {
        const { data: cb } = await admin.from("chatbots").select("website_analysis").eq("id", chatbot_id).single();
        websiteAnalysis = cb?.website_analysis || {};
        const { data: pgs } = await admin.from("scraped_pages").select("content, title, url").eq("chatbot_id", chatbot_id);
        allContent = (pgs || []).map((p: { content: string; title: string; url: string }) => `--- PAGE: ${p.title} (${p.url}) ---\n${p.content}`).join("\n\n");
        allPages = pgs || [];
      }

      const totalPages = allPages.length;

      // ── Chunk + Embed with OVERLAP and METADATA ──
      await updateProgress({ status: "embedding", current_title: "📦 Building knowledge base with smart chunking...", pages_scraped: totalPages });

      let totalChunks = 0;
      for (const page of allPages) {
        const pageContent = page.content || "";
        const pageTitle = page.title || "Unknown";
        const pageUrl = page.url || "";
        const chunks = chunkText(pageContent);
        const baseIndex = totalChunks;
        totalChunks += chunks.length;

        // Process all chunks for this page concurrently to save significant execution time
        await Promise.all(chunks.map(async (chunk, i) => {
          try {
            const embedding = await embed(chunk);
            if (embedding.length > 0) {
              await admin.from("documents").insert({
                chatbot_id, content: chunk, embedding: JSON.stringify(embedding),
                chunk_index: baseIndex + i, token_count: Math.ceil(chunk.length / 4),
                source_url: pageUrl, metadata: { page_title: pageTitle, page_url: pageUrl },
              });
            }
          } catch (e) {
            console.error(`Embedding chunk ${i} from ${pageUrl} failed:`, e);
          }
        }));

        await updateProgress({
          status: "embedding",
          current_title: `📦 Embedded: ${pageTitle} (${totalChunks} chunks total)`,
        });
      }

      // ── Generate System Prompt (10-BLOCK STRUCTURE) ──
      await updateProgress({ status: "generating_prompt", current_title: "✨ Generating AI personality & system prompt..." });
      console.log("[Pipeline] Generating system prompt with OpenRouter...");

      const systemPrompt = await generateSystemPrompt(websiteAnalysis, allContent, websiteUrl);
      const quickPrompts = await generateQuickPrompts(websiteAnalysis);

      console.log(`[Pipeline] System prompt generated: ${systemPrompt.length} chars`);

      // Save quick prompts
      await admin.from("quick_prompts").delete().eq("chatbot_id", chatbot_id);
      for (let i = 0; i < quickPrompts.length; i++) {
        await admin.from("quick_prompts").insert({
          chatbot_id, label: quickPrompts[i].label, message: quickPrompts[i].message, display_order: i,
        });
      }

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

      await admin.from("training_sources").update({ status: "trained" }).eq("chatbot_id", chatbot_id);

      await updateProgress({
        status: "done",
        current_title: `🎉 Done! ${totalPages} pages, ${totalChunks} knowledge chunks`,
        pages_scraped: totalPages, pages_found: totalPages,
      });

      console.log(`[Pipeline] ✅ Complete! ${totalPages} pages | ${totalChunks} chunks | prompt: ${systemPrompt.length} chars`);

      return new Response(
        JSON.stringify({ success: true, pages_scraped: totalPages, chunks_created: totalChunks, analysis: websiteAnalysis }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // ── PHASE: ADD CUSTOM KNOWLEDGE SOURCE ──
    if (phase === "add-knowledge") {
      const { title, raw_text } = await req.clone().json();
      if (!raw_text) throw new Error("Missing raw_text");

      const sourceUrl = `custom_${Date.now()}`;
      
      const { data: source } = await admin.from("training_sources").insert({
        chatbot_id, type: "custom", source_url: sourceUrl, file_name: title || "Custom Text", raw_text, status: "processing", pages_count: 1
      }).select("id").single();

      const chunks = chunkText(raw_text);
      const { data: existingChatbot } = await admin.from("chatbots").select("total_chunks").eq("id", chatbot_id).single();
      const currentChunks = existingChatbot?.total_chunks || 0;
      let embeddedCount = 0;

      await Promise.all(chunks.map(async (chunk, i) => {
        try {
          const embedding = await embed(chunk);
          if (embedding.length > 0) {
            await admin.from("documents").insert({
              chatbot_id, content: chunk, embedding: JSON.stringify(embedding),
              chunk_index: currentChunks + i, token_count: Math.ceil(chunk.length / 4),
              source_url: sourceUrl, metadata: { page_title: title || "Custom Text", page_url: sourceUrl },
            });
            embeddedCount++;
          }
        } catch (e) {
          console.error(`Embedding custom chunk ${i} failed:`, e);
        }
      }));

      await admin.from("chatbots").update({ total_chunks: currentChunks + embeddedCount }).eq("id", chatbot_id);
      await admin.from("training_sources").update({ status: "trained" }).eq("id", source?.id);

      return new Response(JSON.stringify({ success: true, chunks_added: embeddedCount }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    return new Response(JSON.stringify({ success: true }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });

  } catch (e: unknown) {
    console.error("scrape-train error:", e);
    try {
      const { chatbot_id } = await (async () => { try { return await req.clone().json(); } catch { return {} as { chatbot_id?: string }; } })();
      if (chatbot_id) {
        const admin = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);
        await admin.from("scraping_progress").upsert({ chatbot_id, status: "error", current_title: `❌ Error: ${(e as Error).message}`, updated_at: new Date().toISOString() }, { onConflict: "chatbot_id" });
        await admin.from("chatbots").update({ status: "error" }).eq("id", chatbot_id);
      }
    } catch { }
    return new Response(
      JSON.stringify({ error: (e as Error).message }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
