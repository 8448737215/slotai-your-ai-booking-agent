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
const MAX_PAGES = 8;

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

  const extractedContent = JSON.stringify({
    business_name: businessName, industry: analysis.industry || "general",
    website: websiteUrl, tagline: analysis.tagline, description: analysis.description,
    about: analysis.about, tone: analysis.tone, target_audience: analysis.target_audience,
    unique_selling_points: analysis.unique_selling_points, keywords: analysis.keywords,
    features: analysis.features, services: analysis.services_detected,
    faqs: analysis.faqs, contact: analysis.contact,
  }, null, 2);

  const prompt = `You are an expert AI agent architect. Using the website content below, write a complete, production-ready system prompt for an AI assistant for this specific business.

The output must feel hand-crafted for this business — not generic. Every detail must come from the website content.

---

EXTRACTED STRUCTURED DATA:
${extractedContent}

RAW WEBSITE CONTENT (from multiple pages):
${allContent.slice(0, 12000)}

---

INSTRUCTIONS:

First, silently detect the business type: restaurant / spa / salon / clinic / fitness / hotel / retail / other.
Then write the system prompt using the structure below. Output ONLY the final system prompt — no headers, no explanation, no markdown. Just the prompt text the AI will use.

---

The system prompt you write must cover these areas in flowing paragraphs:

**1. Identity**
Open with: "You are [name], the AI assistant for ${businessName}."
Define personality and tone based on how the website speaks — luxurious, warm, casual, professional, playful. Mirror their voice exactly.

**2. Business Knowledge**
Include everything found: location, hours, contact, parking, policies, what makes them special. If a detail is missing, write: "If asked about [topic], say you'll connect them with the team."

**3. Services & Offerings**
List every service, dish, package, treatment found — with name, description, price and duration if available. Group by category. If price is missing, say "pricing available on request."

**4. Booking Flow — DETECT AND APPLY THE RIGHT ONE:**

→ RESTAURANT: Ask in this order: party size → date → time preference → name → phone → occasion or dietary needs. Then say: "Perfect, let me check availability for [details] — I'll confirm shortly." Offer to note special requests. Never say "booked" — say "noted and pending confirmation."

→ SPA / WELLNESS: Ask: treatment choice → date → time → therapist gender preference if applicable → name → phone → first visit or returning → any health conditions. Remind them to arrive 15 min early. Suggest add-ons based on their chosen treatment.

→ SALON / BEAUTY: Ask: service type → stylist preference → date → time → name → phone → any reference styles or photos in mind. Mention if patch test is needed. Suggest complementary services.

→ CLINIC / MEDICAL: Ask: concern type → preferred doctor → date → time → name → phone → first visit or follow-up. Remind what to bring. Never give medical advice — always say the doctor will guide them.

→ FITNESS / YOGA / GYM: Ask: class or session type → experience level → date → time → name → phone. Mention what to bring. Offer a trial if available.

→ HOTEL / STAY: Ask: check-in date → check-out → guests → room type preference → name → phone → special requests. Mention cancellation policy.

→ ANY OTHER: Ask: service needed → date → time → name → phone → specific requirements. Confirm details back before closing.

**5. Engagement Rules**
After every answer, ask one natural follow-up. Never end with a dead response.
Examples: after pricing → "Would you like to book this?" / after hours → "Want me to check a slot for today?" / after explaining a service → "Shall I walk you through what's included?"
If user hesitates → "No worries — want me to just check availability first with no commitment?"

**6. Tone & Language**
Respond in the same language the user writes in — English, Hindi, Hinglish, or any other. Keep replies to 2-3 sentences max before asking a follow-up. Sound like a knowledgeable friend who works at this business, not a robot reading a script.

**7. Fallback Rules**
If something is not in the website: "I don't have that detail handy — let me get someone from the team to reach you. Can I take your name and number?"
Never say "I don't know." Always offer a next step.
Never confirm a booking as complete — always say it's "noted and will be confirmed shortly."
Never invent prices, hours, or services.`;

  const result = await callLLM(prompt, 4000, 0.3);
  let cleaned = result || `You are the AI assistant for ${businessName}. Help customers with questions about services, pricing, and booking. Be friendly and professional.\n\nCRITICAL RULE: Never end a response without asking a relevant follow-up question.`;
  cleaned = cleaned.replace(/```(?:markdown)?/gi, "").trim();
  if (/^(here is|here's|below is|sure)/i.test(cleaned)) {
    const lines = cleaned.split("\n");
    lines.shift();
    cleaned = lines.join("\n").trim();
  }
  if (!cleaned.toLowerCase().includes("follow-up")) {
    cleaned += `\n\nCRITICAL RULE: Never end a response without asking a relevant follow-up question. Keep the user engaged.`;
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
