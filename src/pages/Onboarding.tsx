import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { Zap, Globe, Sparkles, Check, Loader2, Copy, ExternalLink, Bot } from "lucide-react";

interface TrainingProgress {
  percentage: number;
  pagesScraped: number;
  currentTitle: string;
  status: string;
}

interface ExtractedContent {
  business_name?: string;
  keywords?: string[];
  suggested_keywords?: string[];
  about?: string;
  description?: string;
  features?: string[];
  industry?: string;
  services_detected?: Array<{ name: string; price?: string; duration?: string }>;
  faqs?: Array<{ question: string; answer: string }>;
  contact?: { phone?: string; email?: string; address?: string };
}

export default function Onboarding() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [step, setStep] = useState(1);
  const [saving, setSaving] = useState(false);
  const [businessId, setBizId] = useState<string | null>(null);
  const [chatbotId, setChatbotId] = useState<string | null>(null);

  // Step 1 — only website URL
  const [website, setWebsite] = useState("");

  // Step 2 — Training
  const [scraping, setScraping] = useState(false);
  const [progress, setProgress] = useState<TrainingProgress>({
    percentage: 0, pagesScraped: 0, currentTitle: "", status: "idle",
  });
  const [extractedContent, setExtractedContent] = useState<ExtractedContent | null>(null);
  const [scrapedContent, setScrapedContent] = useState("");
  const [trainingError, setTrainingError] = useState("");

  // Step 3
  const [copied, setCopied] = useState(false);

  const startAnalysis = async () => {
    if (!website.trim()) {
      toast({ title: "Please enter your website URL", variant: "destructive" });
      return;
    }
    setSaving(true);

    // Normalize URL
    let normalizedUrl = website.trim();
    if (!normalizedUrl.startsWith("http")) {
      normalizedUrl = `https://${normalizedUrl}`;
    }

    // Create business with minimal info (will be enriched by AI)
    const { data: biz, error: bizErr } = await supabase
      .from("businesses")
      .insert({ user_id: user!.id, name: "My Business", website_url: normalizedUrl, onboarding_step: 2 })
      .select("id")
      .single();

    if (bizErr) {
      toast({ title: "Error", description: bizErr.message, variant: "destructive" });
      setSaving(false);
      return;
    }
    setBizId(biz.id);

    // Create chatbot
    const { data: chatbot } = await supabase
      .from("chatbots")
      .insert({ business_id: biz.id, name: "AI Assistant" })
      .select("id")
      .single();

    if (chatbot) setChatbotId(chatbot.id);
    setSaving(false);
    setStep(2);

    // Start training immediately
    startTraining(biz.id, chatbot?.id || null, normalizedUrl);
  };

  const startTraining = async (bizId: string, cbId: string | null, url: string, phase: string = "analyze") => {
    if (!cbId) {
      const { data: cb } = await supabase.from("chatbots").select("id").eq("business_id", bizId).single();
      if (!cb) { toast({ title: "Chatbot not found", variant: "destructive" }); return; }
      cbId = cb.id;
      setChatbotId(cb.id);
    }

    if (phase === "analyze") {
      setScraping(true);
      setTrainingError("");
      setProgress({ percentage: 5, pagesScraped: 0, currentTitle: "Connecting to Jina AI...", status: "running" });
    } else {
      setStep(4);
      setScraping(true);
      setProgress({ percentage: 50, pagesScraped: 1, currentTitle: "Creating AI agent for your business...", status: "embedding" });
    }

    // Fire edge function
    supabase.functions.invoke("scrape-train", {
      body: { business_id: bizId, chatbot_id: cbId, phase },
    }).then(({ data, error }) => {
      if (error) {
        console.error("scrape-train error:", error);
      } else if (phase === "analyze" && data?.analysis) {
        setExtractedContent(data.analysis);
      }
    }).catch(e => console.error("scrape-train invoke error:", e));
  };

  const createAgent = () => {
    if (!businessId || !chatbotId) return;
    startTraining(businessId, chatbotId, website, "train");
  };

  // Poll progress
  useEffect(() => {
    if (!scraping || !chatbotId) return;

    const poll = async () => {
      try {
        const { data: prog } = await supabase
          .from("scraping_progress")
          .select("*")
          .eq("chatbot_id", chatbotId)
          .single();

        if (prog) {
          const phasePct: Record<string, number> = {
            running: 25, extracting: 50, analyzed: 100, embedding: 70, generating_prompts: 88, done: 100, error: 0,
          };
          const pct = phasePct[prog.status || "running"] ?? 10;

          setProgress({
            percentage: pct,
            pagesScraped: prog.pages_scraped || 0,
            currentTitle: prog.current_title || "",
            status: prog.status || "running",
          });

          if (prog.status === "analyzed" && step === 2) {
            setScraping(false);
            setStep(3);
          }

          if (prog.status === "done") {
            setScraping(false);
            await supabase.from("businesses").update({ onboarding_completed: true, onboarding_step: 3 }).eq("id", businessId!);
            setTimeout(() => navigate("/dashboard/agent"), 1500);
          }
          if (prog.status === "error") {
            setScraping(false);
            setTrainingError(prog.current_title || "Training failed");
          }
        }

        if (step === 2) {
          // Get website analysis continuously in phase 1
          const { data: chatbot } = await supabase
            .from("chatbots")
            .select("website_analysis")
            .eq("id", chatbotId)
            .single();
          if (chatbot?.website_analysis && typeof chatbot.website_analysis === "object" && Object.keys(chatbot.website_analysis as any).length > 2) {
            setExtractedContent(chatbot.website_analysis as any);
          }

          // Get scraped content preview
          const { data: pages } = await supabase
            .from("scraped_pages")
            .select("content, title")
            .eq("chatbot_id", chatbotId)
            .limit(1);
          if (pages?.[0]?.content) {
            setScrapedContent(pages[0].content.slice(0, 2000));
          }
        }
      } catch (e) {
        console.error("Poll error:", e);
      }
    };

    poll();
    const interval = setInterval(poll, 2000);
    return () => clearInterval(interval);
  }, [scraping, chatbotId, businessId, step, navigate]);

  const finishOnboarding = async () => {
    navigate("/dashboard/agent");
  };

  const copyEmbed = () => {
    navigator.clipboard.writeText(`<script src="https://cdn.slotai.in/widget.js" data-bot-id="${chatbotId || businessId}"></script>`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const steps = [
    { num: 1, label: "Enter Website" },
    { num: 2, label: "AI Analysis" },
    { num: 3, label: "Your Agent" },
  ];

  const circumference = 2 * Math.PI * 44;
  const statusLabels: Record<string, string> = {
    idle: "Ready to analyze",
    running: "Reading your website...",
    extracting: "Extracting business intelligence...",
    embedding: "Building knowledge base...",
    generating_prompts: "Generating AI agent...",
    done: "✅ AI Agent ready!",
    error: "❌ Error occurred",
  };

  return (
    <div className="min-h-screen flex">
      {/* Left sidebar */}
      <div className="hidden lg:flex w-64 bg-foreground text-background flex-col p-8">
        <div className="flex items-center gap-2 mb-12">
          <Zap className="h-5 w-5" />
          <span className="font-heading text-xl">Slot</span>
          <span className="font-mono font-bold text-xl">AI</span>
        </div>
        <div className="space-y-6">
          {steps.map((s) => (
            <div key={s.num} className="flex items-center gap-3">
              <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-medium border ${s.num < step ? "bg-background text-foreground border-background"
                : s.num === step ? "border-background text-background animate-pulse"
                  : "border-muted-foreground/40 text-muted-foreground/40"
                }`}>
                {s.num < step ? <Check className="h-3 w-3" /> : s.num}
              </div>
              <span className={`text-sm ${s.num <= step ? "text-background" : "text-muted-foreground/40"}`}>
                {s.label}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Right — content */}
      <div className="flex-1 flex items-start justify-center p-6 lg:p-12 bg-background overflow-y-auto">
        <div className="w-full max-w-lg">
          {/* Mobile steps */}
          <div className="lg:hidden flex items-center gap-2 mb-6">
            {steps.map((s) => (
              <div key={s.num} className={`h-1.5 flex-1 rounded-full ${s.num <= step ? "bg-foreground" : "bg-muted"}`} />
            ))}
          </div>

          {/* Step 1 — Just URL */}
          {step === 1 && (
            <div className="space-y-8">
              <div className="space-y-2">
                <h2 className="font-heading text-3xl">Enter your website URL</h2>
                <p className="text-muted-foreground">We'll analyze your website and create an AI agent that knows everything about your business.</p>
              </div>
              <div className="space-y-3">
                <div className="relative">
                  <Globe className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    value={website}
                    onChange={e => setWebsite(e.target.value)}
                    className="rounded-xl pl-10 h-12 text-base"
                    placeholder="yourwebsite.com"
                    onKeyDown={e => e.key === "Enter" && startAnalysis()}
                  />
                </div>
                <p className="text-xs text-muted-foreground">We'll use Jina AI to read your website content, then generate a custom AI agent.</p>
              </div>
              <Button onClick={startAnalysis} disabled={saving} className="rounded-xl w-full h-12 text-base gap-2">
                {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
                Analyze & Create Agent
              </Button>
            </div>
          )}

          {/* Step 2 — Analysis Progress */}
          {step === 2 && (
            <div className="space-y-6">
              <div className="text-center space-y-4">
                <div className="relative w-36 h-36 mx-auto">
                  <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
                    <circle cx="50" cy="50" r="44" fill="none" strokeWidth="6" className="stroke-muted" />
                    <circle
                      cx="50" cy="50" r="44" fill="none" strokeWidth="6"
                      className="stroke-primary transition-all duration-700 animate-pulse"
                      strokeLinecap="round"
                      strokeDasharray={circumference}
                      strokeDashoffset={circumference - (circumference * progress.percentage) / 100}
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-3xl font-bold text-foreground">{progress.percentage}%</span>
                  </div>
                </div>
                <p className="text-sm font-medium animate-pulse">{statusLabels[progress.status] || "Processing..."}</p>
              </div>

              {/* Error */}
              {trainingError && (
                <div className="space-y-3">
                  <p className="text-sm text-destructive text-center">{trainingError}</p>
                  <Button variant="outline" onClick={() => { setStep(1); setTrainingError(""); }} className="rounded-xl w-full">
                    ← Try Again
                  </Button>
                </div>
              )}
            </div>
          )}

          {/* Step 3 — Extracted content table */}
          {step === 3 && extractedContent && (
            <div className="space-y-6 animate-in fade-in zoom-in-95 duration-300">
              <div className="space-y-2">
                <p className="text-sm font-medium text-foreground flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-primary" /> Extraction Complete
                </p>
                <h2 className="text-2xl font-heading">Here is what we found:</h2>
              </div>

              <div className="space-y-4">
                {/* Business name */}
                {extractedContent.business_name && (
                  <div className="bg-primary/5 rounded-xl p-4 border border-primary/20">
                    <p className="font-heading text-lg text-foreground">{extractedContent.business_name}</p>
                    {extractedContent.description && (
                      <p className="text-sm text-muted-foreground mt-1">{extractedContent.description}</p>
                    )}
                  </div>
                )}

                <div className="border border-border rounded-xl flex flex-col overflow-hidden">
                  {[
                    { label: "Phone", value: extractedContent.contact?.phone },
                    { label: "Email", value: extractedContent.contact?.email },
                    { label: "Industry", value: extractedContent.industry },
                    { label: "Tone", value: extractedContent.tone },
                  ].filter(r => r.value).map((row, i) => (
                    <div key={i} className={`flex gap-3 p-3 text-sm ${i % 2 === 0 ? "bg-muted/50" : ""}`}>
                      <span className="font-medium text-foreground w-28 shrink-0">{row.label}</span>
                      <span className="text-muted-foreground">{row.value}</span>
                    </div>
                  ))}
                </div>

                {/* Detected services */}
                {extractedContent.services_detected && extractedContent.services_detected.length > 0 && (
                  <div>
                    <p className="text-xs font-medium text-muted-foreground mb-2 uppercase">🛠 Services</p>
                    <div className="flex flex-wrap gap-1.5">
                      {extractedContent.services_detected.map((s, i) => (
                        <Badge key={i} variant="secondary" className="rounded-full text-xs">
                          {s.name}{s.price ? ` • ${s.price}` : ""}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}

                <Button onClick={createAgent} className="rounded-xl w-full h-12 text-base gap-2 mt-4 shadow-md bg-green text-background hover:bg-green/90 border-0">
                  <Zap className="h-4 w-4" /> Create My AI Agent
                </Button>
              </div>
            </div>
          )}

          {/* Step 4 — Building Agent Progress */}
          {step === 4 && (
            <div className="space-y-6 text-center animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div className="mx-auto w-24 h-24 mb-6 relative">
                <div className="absolute inset-0 border-4 border-muted rounded-full"></div>
                <div className="absolute inset-0 border-4 border-primary rounded-full border-t-transparent animate-spin"></div>
                <div className="absolute inset-0 flex items-center justify-center">
                  <Bot className="h-8 w-8 text-primary animate-pulse" />
                </div>
              </div>

              <div className="space-y-2">
                <h2 className="font-heading text-2xl">{progress.currentTitle || "Creating AI agent for that business..."}</h2>
                <p className="text-muted-foreground">Generating custom system prompts and embedding core knowledge base...</p>
              </div>

              {progress.status === "done" && (
                <div className="bg-green/10 text-green rounded-xl p-4 mt-6 animate-in slide-in-from-bottom-2">
                  <p className="font-semibold flex items-center justify-center gap-2"><Check className="h-5 w-5" /> AI Agent Ready!</p>
                  <p className="text-xs mt-1">Redirecting you to the dashboard...</p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
