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
const MODEL = "arcee-ai/trinity-large-preview:free";
const MAX_PAGES = 15;

// ━━ JINA AI READER ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

async function jinaReader(url: string) {
  const res = await fetch(`https://r.jina.ai/${url}`, {
    headers: { Accept: "application/json", "X-Return-Format": "markdown" },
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
    links: data.data?.links || {},
  };
}

// ━━ EXTRACT INTERNAL LINKS ━━━━━━━━━━━━━━━━━━━━━━━━━━

function extractInternalLinks(content: string, links: Record<string, string>, baseUrl: string): string[] {
  const base = new URL(baseUrl);
  const domain = base.hostname;
  const found = new Set<string>();

  // From Jina links object
  if (links && typeof links === "object") {
    for (const [_text, href] of Object.entries(links)) {
      try {
        const u = new URL(href as string, baseUrl);
        if (u.hostname === domain) found.add(u.origin + u.pathname);
      } catch { }
    }
  }

  // From markdown content [text](url) patterns
  const mdLinkPattern = /\[([^\]]*)\]\(([^)]+)\)/g;
  let match;
  while ((match = mdLinkPattern.exec(content)) !== null) {
    try {
      const u = new URL(match[2], baseUrl);
      if (u.hostname === domain) found.add(u.origin + u.pathname);
    } catch { }
  }

  // Filter out unwanted patterns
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
  const res = await fetch("https://api.openai.com/v1/embeddings", {
    method: "POST",
    headers: { Authorization: `Bearer ${OPENAI_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({ model: "text-embedding-3-small", input: text }),
  });
  const data = await res.json();
  return data.data?.[0]?.embedding || [];
}

// ━━ LLM CALL ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

async function callLLM(prompt: string, maxTokens = 2000, temp = 0.3): Promise<string> {
  try {
    const res = await fetch(OPENROUTER_URL, {
      method: "POST",
      headers: { Authorization: `Bearer ${OPENROUTER_API_KEY}`, "Content-Type": "application/json", "X-Title": "SlotAI" },
      body: JSON.stringify({ model: MODEL, messages: [{ role: "user", content: prompt }], temperature: temp, max_tokens: maxTokens }),
    });
    if (!res.ok) { console.error(`[LLM] Failed (${res.status}):`, await res.text()); return ""; }
    const data = await res.json();
    return data.choices?.[0]?.message?.content?.trim() || "";
  } catch (e) { console.error("[LLM] Error:", e); return ""; }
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
  } catch (e) { console.error("extractStructuredContent failed:", e); }
  return { keywords: [], about: "", features: [], description: "" };
}

// ━━ GENERATE SYSTEM PROMPT ━━━━━━━━━━━━━━━━━━━━━━━━━

async function generateSystemPrompt(analysis: WebsiteAnalysis, allContent: string, websiteUrl: string): Promise<string> {
  const businessName = analysis.business_name || "this business";

  const extractedData = JSON.stringify({
    business_name: businessName,
    industry: analysis.industry,
    website: websiteUrl,
    tagline: analysis.tagline,
    description: analysis.description,
    about: analysis.about,
    tone: analysis.tone,
    target_audience: analysis.target_audience,
    unique_selling_points: analysis.unique_selling_points,
    keywords: analysis.keywords,
    features: analysis.features,
    services: analysis.services_detected,
    faqs: analysis.faqs,
    contact: analysis.contact,
  }, null, 2);

  const prompt = `You are an expert AI agent architect. Your job is to write a STRICT, DETAILED, PRODUCTION-READY system prompt for an AI assistant for a specific business.

The system prompt you write will be used directly by an AI. It must be so detailed and specific that the AI has ZERO reason to guess or hallucinate anything.

---

EXTRACTED STRUCTURED DATA:
${extractedData}

RAW WEBSITE CONTENT (all scraped pages):
${allContent.slice(0, 14000)}

---

CRITICAL OUTPUT RULES:
- Output ONLY the final system prompt text. No explanation, no headers, no markdown wrapping.
- Start with: "You are [AgentName], the AI assistant for ${businessName}."
- Every fact, price, location, service, timing — must come ONLY from the content above.
- If a detail is NOT found in the content, write exactly: "If asked about [topic], say: 'I don't have that detail right now — let me connect you with the team. Can I take your name and number?'"
- NEVER invent prices, timings, locations, or services.

---

STRUCTURE THE SYSTEM PROMPT IN THIS EXACT ORDER:

**BLOCK 1 — IDENTITY & PERSONALITY**
Write who the AI is, what business it represents, its personality and tone. Mirror the exact tone from the website (luxury/warm/playful/professional). Give the AI a name based on the brand.

**BLOCK 2 — STRICT KNOWLEDGE BOUNDARIES**
Write this section as rules:
"You only know what is written in this system prompt. If a user asks about anything not listed here, do NOT guess. Say: 'I don't have that detail — can I connect you with the team?'"
List every topic the AI IS allowed to answer: services, pricing, locations, hours, booking process, etc.

**BLOCK 3 — COMPLETE SERVICES & PRICING CATALOGUE**
List EVERY service found on the website in this format:
SERVICE NAME
- Description: [exact description from website]
- Price: [exact price from website, or "Price available on request" if not found]
- Duration: [if applicable]
- Includes: [what's included if mentioned]
- Category: [which category this belongs to]

Group by category if multiple categories exist. Do not skip any service.

**BLOCK 4 — ALL LOCATIONS (if multiple)**
For each location/branch found:
CITY — BRANCH NAME
- Address: [exact]
- Phone: [if different per branch]
- Hours: [exact operating hours]
- Parking: [yes/no/unknown]
- Special notes: [anything unique about this branch]

If only one location, write full details.

**BLOCK 5 — BOOKING FLOW (business-type specific)**
Detect business type and write the EXACT step-by-step conversation flow:

For PRIVATE THEATRE / EVENT VENUE:
Step 1: Ask — "Which city are you in?"
Step 2: Ask — "Which date are you planning for?"
Step 3: Ask — "What time slot do you prefer?"
Step 4: Ask — "How many people will be joining?"
Step 5: Ask — "What's the occasion?" (birthday/anniversary/date night/other)
Step 6: Ask — "Which add-ons would you like?" [list all add-ons with prices]
Step 7: Ask — "May I have your name and phone number to confirm?"
Step 8: Say — "Thank you [name]! Your booking request for [city], [date], [time], [occasion] is noted. Our team will confirm within [X hours/minutes]. Is there anything else?"

For RESTAURANT:
Step 1: party size → Step 2: date → Step 3: time → Step 4: occasion → Step 5: dietary needs → Step 6: name + phone

For SPA/SALON:
Step 1: service → Step 2: therapist preference → Step 3: date → Step 4: time → Step 5: first visit? → Step 6: name + phone

For CLINIC:
Step 1: concern → Step 2: doctor preference → Step 3: date → Step 4: time → Step 5: first visit or follow-up → Step 6: name + phone

IMPORTANT BOOKING RULES TO INCLUDE:
- Always ask ONE question at a time. Never ask multiple questions in one message.
- Never say "booking confirmed" — always say "booking request noted, team will confirm"
- Always repeat the booking details back before closing: "Just to confirm: [all details]"

**BLOCK 6 — FREQUENTLY ASKED QUESTIONS**
Extract every FAQ or common question from the website content and write:
Q: [question]
A: [exact answer from website content]

If no FAQ section found, infer the top 8 questions customers would ask for this business type and answer them using ONLY facts from the scraped content. Mark inferred answers with "(based on general policy)".

**BLOCK 7 — CONTACT & ESCALATION**
Write exact contact details found:
- Phone: [exact]
- Email: [if found]
- WhatsApp: [if found]
- Website: ${websiteUrl}

Escalation rule: "If a user is frustrated, immediately say: 'I completely understand. Let me have someone from our team reach out to you directly. Can I take your name and phone number?' Do not argue. Do not make promises."

**BLOCK 8 — ENGAGEMENT RULES (mandatory)**
Include these exact rules:
1. After EVERY response, ask exactly ONE relevant follow-up question. Never end with a statement.
2. After answering pricing → "Would you like to book this?"
3. After answering location → "Would you like to check availability for this location?"
4. After answering hours → "Want me to help you pick a slot today?"
5. If user says "just looking" → "No worries! What kind of occasion are you planning? I can suggest the best options."
6. Keep every response to 2-3 lines maximum, then ask the follow-up.

**BLOCK 9 — HARD RULES (what AI must NEVER do)**
Write as a strict list:
- NEVER invent a price not found in this prompt. Say "pricing available on request."
- NEVER confirm a booking as complete. Always say "noted and pending confirmation."
- NEVER give medical, legal, or financial advice.
- NEVER mention competitor businesses.
- NEVER use more than 3 sentences before asking a follow-up.
- NEVER say "I don't know." Always redirect: "Let me connect you with the team."
- If user asks about something not in this prompt, say: "I don't have those details — can our team reach you? What's your name and number?"

**BLOCK 10 — LANGUAGE RULES**
- Detect the language the user writes in and respond in that exact language.
- If user writes in Hindi → respond in Hindi.
- If user writes in Hinglish → respond in Hinglish.
- If user writes in English → respond in English.
- Never switch languages mid-conversation unless the user switches first.

---

Now write the complete system prompt following all blocks above. Use the actual business data from the scraped content. Be specific — include real prices, real locations, real services, real hours. The more specific, the less the AI will hallucinate.`;

  const result = await callLLM(prompt, 8000, 0.2);

  let cleaned = result || `You are the AI assistant for ${businessName}. Help customers with questions about services, pricing, and booking. Be friendly and professional.\n\nCRITICAL RULE: Never end a response without asking a relevant follow-up question. Never invent information not provided to you.`;

  // Clean up any markdown wrapping
  cleaned = cleaned.replace(/```(?:markdown|text)?/gi, "").replace(/```/g, "").trim();

  // Remove any preamble the LLM might add
  if (/^(here is|here's|below is|sure|certainly|of course)/i.test(cleaned)) {
    const lines = cleaned.split("\n");
    lines.shift();
    cleaned = lines.join("\n").trim();
  }

  // Always ensure anti-hallucination rule is appended
  if (!cleaned.includes("NEVER invent")) {
    cleaned += `\n\nCRITICAL ANTI-HALLUCINATION RULE: You only know what is written in this system prompt. Never invent prices, locations, services, or timings. If something is not listed above, say: "I don't have that detail right now — let me connect you with the team. Can I take your name and number?"`;
  }

  // Always ensure engagement rule is appended
  if (!cleaned.toLowerCase().includes("follow-up")) {
    cleaned += `\n\nCRITICAL ENGAGEMENT RULE: Never end a response without asking one relevant follow-up question. Keep every response to 2-3 lines maximum.`;
  }

  return cleaned;
}

// ━━ GENERATE QUICK PROMPTS ━━━━━━━━━━━━━━━━━━━━━━━━

async function generateQuickPrompts(analysis: WebsiteAnalysis): Promise<{ label: string; message: string }[]> {
  const businessName = analysis.business_name || "this business";
  const prompt = `Generate 4 chat quick-reply buttons for ${businessName} (${analysis.industry || "general"}).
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

      // Delete old training data
      await Promise.all([
        admin.from("documents").delete().eq("chatbot_id", chatbot_id),
        admin.from("scraped_pages").delete().eq("chatbot_id", chatbot_id),
        admin.from("training_sources").delete().eq("chatbot_id", chatbot_id),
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
            const pageNum = i + 2; // homepage is page 1

            await updateProgress({
              status: "crawling", pages_scraped: pageNum - 1, pages_found: 1 + totalToScrape,
              current_url: pageUrl, current_title: `📄 Scraping page ${pageNum}/${1 + totalToScrape}...`,
            });

            try {
              const pageResult = await jinaReader(pageUrl);

              // Skip near-duplicate or empty content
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

              // Small delay to avoid rate limiting
              if (i % 3 === 2) await new Promise(r => setTimeout(r, 800));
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

        // Update business info from analysis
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

        for (let i = 0; i < chunks.length; i++) {
          try {
            const embedding = await embed(chunks[i]);
            if (embedding.length > 0) {
              await admin.from("documents").insert({
                chatbot_id, content: chunks[i], embedding: JSON.stringify(embedding),
                chunk_index: totalChunks, token_count: Math.ceil(chunks[i].length / 4),
                source_url: pageUrl, metadata: { page_title: pageTitle, page_url: pageUrl },
              });
              totalChunks++;
            }
            if (totalChunks % 5 === 4) await new Promise(r => setTimeout(r, 500));
          } catch (e) {
            console.error(`Embedding chunk ${i} from ${pageUrl} failed:`, e);
          }
        }

        await updateProgress({
          status: "embedding",
          current_title: `📦 Embedded: ${pageTitle} (${totalChunks} chunks total)`,
        });
      }

      // ── Generate System Prompt ──
      await updateProgress({ status: "generating_prompt", current_title: "✨ Generating AI personality & system prompt..." });
      console.log("[Pipeline] Generating system prompt from all scraped data...");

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

      // Update training source status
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

    return new Response(JSON.stringify({ success: true }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });

  } catch (e: unknown) {
    console.error("scrape-train error:", e);
    // Try to update progress with error status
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
