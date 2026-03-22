import { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { Zap, Globe, Sparkles, Check, Bot, FileText, ExternalLink, ChevronDown, ChevronUp, MessageCircle } from "lucide-react";

interface ExtractedContent {
  business_name?: string;
  tagline?: string;
  keywords?: string[];
  suggested_keywords?: string[];
  about?: string;
  description?: string;
  features?: string[];
  industry?: string;
  tone?: string;
  target_audience?: string;
  services_detected?: Array<{ name: string; price?: string; duration?: string }>;
  faqs?: Array<{ question: string; answer: string }>;
  contact?: { phone?: string; email?: string; address?: string };
  unique_selling_points?: string[];
}

interface ScrapedPage {
  title: string;
  url: string;
  word_count?: number;
}

type FlowPhase = "url" | "crawling" | "preview" | "creating" | "done";

export default function Onboarding() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const forceNewBiz = searchParams.get("new") === "1";
  const { toast } = useToast();

  const [website, setWebsite] = useState("");
  const [phase, setPhase] = useState<FlowPhase>("url");
  const [businessId, setBizId] = useState<string | null>(null);
  const [chatbotId, setChatbotId] = useState<string | null>(null);
  const [extractedContent, setExtractedContent] = useState<ExtractedContent | null>(null);
  const [progressTitle, setProgressTitle] = useState("");
  const [progressStatus, setProgressStatus] = useState("");
  const [pagesFound, setPagesFound] = useState(0);
  const [pagesScraped, setPagesScraped] = useState(0);
  const [currentUrl, setCurrentUrl] = useState("");
  const [scrapedPages, setScrapedPages] = useState<ScrapedPage[]>([]);
  const [showAllPages, setShowAllPages] = useState(false);
  const [favicon, setFavicon] = useState<string | null>(null);

  // Get favicon from URL
  useEffect(() => {
    if (website.trim()) {
      let url = website.trim();
      if (!url.startsWith("http")) url = `https://${url}`;
      try {
        const domain = new URL(url).origin;
        setFavicon(`https://www.google.com/s2/favicons?domain=${domain}&sz=64`);
      } catch { setFavicon(null); }
    }
  }, [website]);

  // ── Step 1: Crawl website (fast — no training) ──
  const handleFetch = async () => {
    if (!website.trim()) {
      toast({ title: "Please enter your website URL", variant: "destructive" });
      return;
    }

    let normalizedUrl = website.trim();
    if (!normalizedUrl.startsWith("http")) normalizedUrl = `https://${normalizedUrl}`;

    setPhase("crawling");
    setProgressTitle("Connecting to your website...");
    setProgressStatus("discovering");
    setPagesFound(0);
    setPagesScraped(0);

    const { data: sessionData } = await supabase.auth.getSession();
    const currentUser = sessionData?.session?.user;
    if (!currentUser) {
      toast({ title: "Session expired", description: "Please log in again.", variant: "destructive" });
      setPhase("url");
      return;
    }

    // Reuse or create business
    const { data: existingBizRows } = await supabase
      .from("businesses")
      .select("id")
      .eq("user_id", currentUser.id)
      .order("updated_at", { ascending: false })
      .limit(1);

    const existingBizId = !forceNewBiz ? existingBizRows?.[0]?.id : null;
    let bizId: string;

    if (existingBizId) {
      const { data: updatedBiz, error: updateBizErr } = await supabase
        .from("businesses")
        .update({ website_url: normalizedUrl, onboarding_step: 2, onboarding_completed: false })
        .eq("id", existingBizId)
        .select("id")
        .single();
      if (updateBizErr || !updatedBiz) {
        toast({ title: "Error", description: updateBizErr?.message || "Could not update business", variant: "destructive" });
        setPhase("url");
        return;
      }
      bizId = updatedBiz.id;
    } else {
      const { data: biz, error: bizErr } = await supabase
        .from("businesses")
        .insert({ user_id: currentUser.id, name: "My Business", website_url: normalizedUrl, onboarding_step: 2 })
        .select("id")
        .single();
      if (bizErr || !biz) {
        toast({ title: "Error", description: bizErr?.message || "Could not create business", variant: "destructive" });
        setPhase("url");
        return;
      }
      bizId = biz.id;
    }

    setBizId(bizId);

    // Reuse or create chatbot
    const { data: existingChatbotRows } = await supabase
      .from("chatbots")
      .select("id")
      .eq("business_id", bizId)
      .order("created_at", { ascending: false })
      .limit(1);

    let cbId: string;
    if (existingChatbotRows?.[0]?.id) {
      cbId = existingChatbotRows[0].id;
    } else {
      const { data: chatbot, error: chatbotErr } = await supabase
        .from("chatbots")
        .insert({ business_id: bizId, name: "AI Assistant" })
        .select("id")
        .single();
      if (chatbotErr || !chatbot) {
        toast({ title: "Error", description: chatbotErr?.message || "Could not create chatbot", variant: "destructive" });
        setPhase("url");
        return;
      }
      cbId = chatbot.id;
    }

    setChatbotId(cbId);

    // Fire analyze phase — crawl only
    supabase.functions.invoke("scrape-train", {
      body: { business_id: bizId, chatbot_id: cbId, phase: "analyze" },
    }).then(({ data }) => {
      if (data?.analysis) setExtractedContent(data.analysis);
    }).catch(e => console.error("scrape-train error:", e));
  };

  // ── Step 2: Create agent (train) ──
  const handleCreateAgent = () => {
    if (!businessId || !chatbotId) return;
    setPhase("creating");
    setProgressTitle("Generating AI system prompt...");
    setProgressStatus("embedding");

    supabase.functions.invoke("scrape-train", {
      body: { business_id: businessId, chatbot_id: chatbotId, phase: "train" },
    }).catch(e => console.error("train error:", e));
  };

  // ── Poll progress ──
  useEffect(() => {
    if ((phase !== "crawling" && phase !== "creating") || !chatbotId) return;

    const poll = async () => {
      try {
        const { data: prog } = await supabase
          .from("scraping_progress")
          .select("*")
          .eq("chatbot_id", chatbotId)
          .single();

        if (!prog) return;

        setProgressTitle(prog.current_title || "Processing...");
        setProgressStatus(prog.status || "running");
        if (prog.pages_found) setPagesFound(prog.pages_found);
        if (prog.pages_scraped) setPagesScraped(prog.pages_scraped);
        if (prog.current_url) setCurrentUrl(prog.current_url);

        // Fetch scraped pages list
        const { data: pages } = await supabase
          .from("scraped_pages")
          .select("title, url, word_count")
          .eq("chatbot_id", chatbotId)
          .order("created_at");
        if (pages) setScrapedPages(pages);

        // Analyze done → show preview
        if (prog.status === "analyzed" && phase === "crawling") {
          const { data: cb } = await supabase.from("chatbots").select("website_analysis").eq("id", chatbotId).single();
          if (cb?.website_analysis && typeof cb.website_analysis === "object") {
            setExtractedContent(cb.website_analysis as any);
          }
          setPhase("preview");
        }

        // Train done → go to dashboard
        if (prog.status === "done" && phase === "creating") {
          setPhase("done");
          await supabase.from("businesses").update({ onboarding_completed: true, onboarding_step: 3 }).eq("id", businessId!);
          if (businessId) {
            localStorage.setItem("slotai_active_business_id", businessId);
          }
          if (chatbotId) {
            localStorage.setItem("slotai_active_chatbot_id", chatbotId);
          }
          setTimeout(() => navigate("/dashboard/agent", { replace: true }), 1500);
        }

        if (prog.status === "error") {
          toast({ title: "Error", description: prog.current_title || "Something went wrong", variant: "destructive" });
          setPhase("url");
        }
      } catch (e) {
        console.error("Poll error:", e);
      }
    };

    poll();
    const interval = setInterval(poll, 1500);
    return () => clearInterval(interval);
  }, [phase, chatbotId, businessId, navigate, toast]);

  // ── Progress phases config ──
  const crawlPhases = [
    { key: "discovering", label: "Discovering", icon: "🔍" },
    { key: "crawling", label: "Crawling", icon: "📄" },
    { key: "extracting", label: "Analyzing", icon: "🧠" },
    { key: "analyzed", label: "Complete", icon: "✅" },
  ];

  const trainPhases = [
    { key: "embedding", label: "Embedding", icon: "📦" },
    { key: "generating_prompt", label: "Generating AI", icon: "✨" },
    { key: "done", label: "Complete", icon: "🎉" },
  ];

  const activePhases = phase === "creating" ? trainPhases : crawlPhases;
  const currentPhaseIdx = activePhases.findIndex(p => p.key === progressStatus);
  const phasePct = Math.max(5, Math.round(((Math.max(0, currentPhaseIdx) + 1) / activePhases.length) * 100));

  const displayedPages = showAllPages ? scrapedPages : scrapedPages.slice(0, 4);

  const whatsappUrl = "https://wa.me/919310022939";

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <div className="w-full max-w-lg">
        {/* Logo */}
        <div className="flex items-center gap-2 mb-8 justify-center">
          <Zap className="h-5 w-5 text-primary" />
          <span className="font-heading text-xl">Slot</span>
          <span className="font-mono font-bold text-xl">AI</span>
        </div>

        {/* ── Phase: Enter URL ── */}
        {phase === "url" && (
          <div className="space-y-6 animate-in fade-in duration-300">
            <div className="text-center space-y-2">
              <h1 className="font-heading text-3xl">Paste your website link</h1>
              <p className="text-muted-foreground text-sm">We'll read your website and create an AI agent for your business.</p>
            </div>
            <div className="relative">
              <Globe className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                value={website}
                onChange={e => setWebsite(e.target.value)}
                className="rounded-xl pl-10 h-12 text-base"
                placeholder="yourwebsite.com"
                onKeyDown={e => e.key === "Enter" && handleFetch()}
              />
            </div>
            <Button onClick={handleFetch} className="rounded-xl w-full h-12 text-base gap-2">
              <Sparkles className="h-4 w-4" /> Fetch & Analyze
            </Button>
          </div>
        )}

        {/* ── Phase: Crawling (premium progress UI) ── */}
        {phase === "crawling" && (
          <div className="space-y-6 animate-in fade-in duration-300">
            <div className="text-center space-y-2">
              <h2 className="font-heading text-2xl">Scanning your website</h2>
              <p className="text-sm text-muted-foreground">Discovering and reading all pages...</p>
            </div>

            {/* Website identity */}
            <div className="flex items-center gap-3 bg-muted/50 rounded-xl p-4 border border-border">
              {favicon && (
                <img src={favicon} alt="" className="w-10 h-10 rounded-lg border border-border bg-background p-1" onError={() => setFavicon(null)} />
              )}
              <div className="flex-1 min-w-0">
                <p className="font-medium text-sm truncate">{website}</p>
                <p className="text-xs text-muted-foreground">
                  {pagesScraped > 0 ? `${pagesScraped} of ${pagesFound} pages scraped` : "Connecting..."}
                </p>
              </div>
            </div>

            {/* Progress bar + phases */}
            <div className="space-y-3">
              <div className="flex justify-between items-center text-xs text-muted-foreground">
                <span className="font-medium">
                  {activePhases[currentPhaseIdx]?.label || "Starting..."}
                </span>
                <span>{phasePct}%</span>
              </div>
              <div className="h-2 bg-muted rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-primary to-green rounded-full transition-all duration-700 ease-out"
                  style={{ width: `${phasePct}%` }}
                />
              </div>

              {/* Phase step indicators */}
              <div className="flex items-center justify-between gap-1">
                {activePhases.map((p, i) => (
                  <div
                    key={p.key}
                    className={`flex flex-col items-center gap-1 flex-1 transition-opacity duration-300 ${i <= currentPhaseIdx ? "opacity-100" : "opacity-30"}`}
                  >
                    <div className={`w-9 h-9 rounded-full flex items-center justify-center text-sm transition-all duration-300 ${i < currentPhaseIdx ? "bg-green/10 text-green"
                        : i === currentPhaseIdx ? "bg-primary/10 animate-pulse ring-2 ring-primary/20"
                          : "bg-muted"
                      }`}>
                      {p.icon}
                    </div>
                    <span className="text-[10px] text-muted-foreground text-center leading-tight">{p.label}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Live status box */}
            <div className="bg-muted/50 rounded-xl p-3 border border-border/50 space-y-2">
              <div className="flex items-center gap-2">
                <div className="h-2 w-2 rounded-full bg-green animate-pulse" />
                <span className="text-xs font-medium text-foreground truncate">{progressTitle}</span>
              </div>
              {currentUrl && (
                <p className="text-[11px] text-muted-foreground truncate pl-4">
                  📍 {currentUrl}
                </p>
              )}
            </div>

            {/* Scraped pages list */}
            {scrapedPages.length > 0 && (
              <div className="space-y-2">
                <p className="text-xs font-medium text-muted-foreground uppercase">Pages Found</p>
                <div className="bg-background rounded-xl border border-border overflow-hidden">
                  {displayedPages.map((page, i) => (
                    <div
                      key={i}
                      className={`flex items-center gap-3 px-4 py-3 text-sm ${i < displayedPages.length - 1 ? "border-b border-border/50" : ""} animate-in fade-in slide-in-from-top-1`}
                      style={{ animationDelay: `${i * 80}ms` }}
                    >
                      <div className="w-7 h-7 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                        <FileText className="h-3.5 w-3.5 text-primary" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-xs truncate">{page.title || "Untitled Page"}</p>
                        <p className="text-[10px] text-muted-foreground truncate">{page.url}</p>
                      </div>
                      {page.word_count && (
                        <span className="text-[10px] text-muted-foreground whitespace-nowrap">{page.word_count} words</span>
                      )}
                      <Check className="h-3.5 w-3.5 text-green flex-shrink-0" />
                    </div>
                  ))}
                </div>
                {scrapedPages.length > 4 && (
                  <button
                    onClick={() => setShowAllPages(!showAllPages)}
                    className="flex items-center gap-1 text-xs text-primary hover:underline mx-auto"
                  >
                    {showAllPages ? <><ChevronUp className="h-3 w-3" /> Show less</> : <><ChevronDown className="h-3 w-3" /> Show all {scrapedPages.length} pages</>}
                  </button>
                )}
              </div>
            )}
          </div>
        )}

        {/* ── Phase: Preview extracted content ── */}
        {phase === "preview" && extractedContent && (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="text-center space-y-1">
              <div className="flex items-center justify-center gap-2 text-green">
                <Check className="h-5 w-5" />
                <span className="font-medium text-sm">Website analyzed successfully</span>
              </div>
              <h2 className="font-heading text-2xl">Here's what we found</h2>
            </div>

            {/* Website identity card */}
            <div className="flex items-center gap-3 bg-muted/50 rounded-xl p-4 border border-border">
              {favicon && (
                <img src={favicon} alt="" className="w-10 h-10 rounded-lg border border-border bg-background p-1" onError={() => setFavicon(null)} />
              )}
              <div className="flex-1">
                <p className="font-heading text-lg text-foreground">{extractedContent.business_name || website}</p>
                {extractedContent.tagline && (
                  <p className="text-xs text-muted-foreground italic">"{extractedContent.tagline}"</p>
                )}
              </div>
              {extractedContent.industry && (
                <Badge variant="secondary" className="text-[10px] shrink-0">{extractedContent.industry}</Badge>
              )}
            </div>

            {/* Business card */}
            <div className="bg-muted/50 rounded-2xl p-5 border border-border space-y-4">
              {extractedContent.description && (
                <p className="text-sm text-muted-foreground leading-relaxed">{extractedContent.description}</p>
              )}

              {/* Info rows */}
              <div className="border border-border rounded-xl overflow-hidden">
                {[
                  { label: "Tone", value: extractedContent.tone },
                  { label: "Audience", value: extractedContent.target_audience },
                  { label: "Phone", value: extractedContent.contact?.phone },
                  { label: "Email", value: extractedContent.contact?.email },
                ].filter(r => r.value).map((row, i) => (
                  <div key={i} className={`flex gap-3 px-4 py-2.5 text-sm ${i % 2 === 0 ? "bg-background" : ""}`}>
                    <span className="font-medium text-foreground w-20 shrink-0">{row.label}</span>
                    <span className="text-muted-foreground">{row.value}</span>
                  </div>
                ))}
              </div>

              {/* Keywords */}
              {extractedContent.keywords && extractedContent.keywords.length > 0 && (
                <div>
                  <p className="text-xs font-medium text-muted-foreground uppercase mb-2">Keywords</p>
                  <div className="flex flex-wrap gap-1.5">
                    {extractedContent.keywords.map((k, i) => (
                      <Badge key={i} variant="secondary" className="rounded-full text-xs">{k}</Badge>
                    ))}
                  </div>
                </div>
              )}

              {/* Services */}
              {extractedContent.services_detected && extractedContent.services_detected.length > 0 && (
                <div>
                  <p className="text-xs font-medium text-muted-foreground uppercase mb-2">Services Detected</p>
                  <div className="flex flex-wrap gap-1.5">
                    {extractedContent.services_detected.map((s, i) => (
                      <Badge key={i} variant="outline" className="rounded-full text-xs">
                        {s.name}{s.price ? ` • ${s.price}` : ""}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}

              {/* Features */}
              {extractedContent.features && extractedContent.features.length > 0 && (
                <div>
                  <p className="text-xs font-medium text-muted-foreground uppercase mb-2">Features</p>
                  <ul className="space-y-1">
                    {extractedContent.features.slice(0, 5).map((f, i) => (
                      <li key={i} className="text-xs text-muted-foreground flex items-start gap-1.5">
                        <span className="text-primary mt-0.5">✓</span> {f}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            {/* Scraped pages summary */}
            {scrapedPages.length > 0 && (
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-medium text-muted-foreground uppercase">
                    {scrapedPages.length} Pages Crawled
                  </p>
                  <a
                    href={website.startsWith("http") ? website : `https://${website}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1 text-xs text-primary hover:underline"
                  >
                    <ExternalLink className="h-3 w-3" /> Visit site
                  </a>
                </div>
                <div className="bg-background rounded-xl border border-border overflow-hidden max-h-40 overflow-y-auto">
                  {scrapedPages.map((page, i) => (
                    <div key={i} className={`flex items-center gap-2 px-3 py-2 text-xs ${i < scrapedPages.length - 1 ? "border-b border-border/50" : ""}`}>
                      <Check className="h-3 w-3 text-green flex-shrink-0" />
                      <span className="truncate">{page.title || page.url}</span>
                      {page.word_count && (
                        <span className="text-muted-foreground ml-auto whitespace-nowrap">{page.word_count}w</span>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            <Button onClick={handleCreateAgent} className="rounded-xl w-full h-12 text-base gap-2 shadow-md">
              <Bot className="h-4 w-4" /> Create My AI Agent
            </Button>
          </div>
        )}

        {/* ── Phase: Creating agent (training progress) ── */}
        {phase === "creating" && (
          <div className="space-y-6 animate-in fade-in duration-300">
            <div className="text-center space-y-2">
              <h2 className="font-heading text-2xl">Creating your AI agent</h2>
              <p className="text-sm text-muted-foreground">Training on {scrapedPages.length} pages of your website data...</p>
            </div>

            {/* Website identity */}
            <div className="flex items-center gap-3 bg-muted/50 rounded-xl p-4 border border-border">
              {favicon && (
                <img src={favicon} alt="" className="w-10 h-10 rounded-lg border border-border bg-background p-1" onError={() => setFavicon(null)} />
              )}
              <div className="flex-1 min-w-0">
                <p className="font-medium text-sm">{extractedContent?.business_name || website}</p>
                <p className="text-xs text-muted-foreground">{scrapedPages.length} pages • Generating AI personality</p>
              </div>
              <Bot className="h-6 w-6 text-primary animate-pulse" />
            </div>

            {/* Progress bar + train phases */}
            <div className="space-y-3">
              <div className="flex justify-between items-center text-xs text-muted-foreground">
                <span className="font-medium">
                  {trainPhases.find(p => p.key === progressStatus)?.label || "Processing..."}
                </span>
                <span>{phasePct}%</span>
              </div>
              <div className="h-2 bg-muted rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-primary to-green rounded-full transition-all duration-700 ease-out"
                  style={{ width: `${phasePct}%` }}
                />
              </div>

              <div className="flex items-center justify-between gap-1">
                {trainPhases.map((p, i) => {
                  const idx = trainPhases.findIndex(tp => tp.key === progressStatus);
                  return (
                    <div
                      key={p.key}
                      className={`flex flex-col items-center gap-1 flex-1 transition-opacity duration-300 ${i <= idx ? "opacity-100" : "opacity-30"}`}
                    >
                      <div className={`w-9 h-9 rounded-full flex items-center justify-center text-sm transition-all duration-300 ${i < idx ? "bg-green/10 text-green"
                          : i === idx ? "bg-primary/10 animate-pulse ring-2 ring-primary/20"
                            : "bg-muted"
                        }`}>
                        {p.icon}
                      </div>
                      <span className="text-[10px] text-muted-foreground text-center leading-tight">{p.label}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Live status */}
            <div className="bg-muted/50 rounded-xl p-3 border border-border/50">
              <div className="flex items-center gap-2">
                <div className="h-2 w-2 rounded-full bg-green animate-pulse" />
                <span className="text-xs font-medium text-foreground">{progressTitle}</span>
              </div>
            </div>
          </div>
        )}

        {/* ── Phase: Done ── */}
        {phase === "done" && (
          <div className="space-y-4 text-center animate-in fade-in zoom-in-95 duration-500">
            <div className="mx-auto w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center">
              <Check className="h-10 w-10 text-primary" />
            </div>
            <h2 className="font-heading text-2xl">AI Agent Ready! 🎉</h2>
            <p className="text-muted-foreground text-sm">Redirecting to your dashboard...</p>
          </div>
        )}

        <div className="mt-6 flex justify-center">
          <Button asChild variant="outline" className="rounded-xl gap-2 text-xs sm:text-sm">
            <a href={whatsappUrl} target="_blank" rel="noreferrer">
              <MessageCircle className="h-4 w-4" /> Found a bug or need help? WhatsApp us
            </a>
          </Button>
        </div>
      </div>
    </div>
  );
}
