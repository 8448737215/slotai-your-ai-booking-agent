import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { Zap, Globe, Sparkles, Check, Loader2, Bot } from "lucide-react";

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

type FlowPhase = "url" | "fetching" | "preview" | "creating" | "done";

export default function Onboarding() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  const [website, setWebsite] = useState("");
  const [phase, setPhase] = useState<FlowPhase>("url");
  const [businessId, setBizId] = useState<string | null>(null);
  const [chatbotId, setChatbotId] = useState<string | null>(null);
  const [extractedContent, setExtractedContent] = useState<ExtractedContent | null>(null);
  const [progressTitle, setProgressTitle] = useState("");
  const [progressPct, setProgressPct] = useState(0);

  // ── Step 1: Fetch website ──
  const handleFetch = async () => {
    if (!website.trim()) {
      toast({ title: "Please enter your website URL", variant: "destructive" });
      return;
    }

    let normalizedUrl = website.trim();
    if (!normalizedUrl.startsWith("http")) normalizedUrl = `https://${normalizedUrl}`;

    setPhase("fetching");
    setProgressTitle("Connecting to your website...");
    setProgressPct(10);

    // Refresh session to ensure auth token is valid
    const { data: sessionData } = await supabase.auth.getSession();
    const currentUser = sessionData?.session?.user;
    if (!currentUser) {
      toast({ title: "Session expired", description: "Please log in again.", variant: "destructive" });
      setPhase("url");
      return;
    }

    // Reuse existing business/chatbot when available to avoid duplicates
    const { data: existingBizRows } = await supabase
      .from("businesses")
      .select("id")
      .eq("user_id", currentUser.id)
      .order("updated_at", { ascending: false })
      .limit(1);

    const existingBizId = existingBizRows?.[0]?.id;

    let bizId: string;
    if (existingBizId) {
      const { data: updatedBiz, error: updateBizErr } = await supabase
        .from("businesses")
        .update({
          website_url: normalizedUrl,
          onboarding_step: 2,
          onboarding_completed: false,
        })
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

    // Fire analyze phase
    supabase.functions.invoke("scrape-train", {
      body: { business_id: bizId, chatbot_id: cbId, phase: "analyze" },
    }).then(({ data }) => {
      if (data?.analysis) setExtractedContent(data.analysis);
    }).catch(e => console.error("scrape-train error:", e));
  };

  // ── Step 2: Create agent ──
  const handleCreateAgent = () => {
    if (!businessId || !chatbotId) return;
    setPhase("creating");
    setProgressTitle("Generating AI system prompt...");
    setProgressPct(55);

    supabase.functions.invoke("scrape-train", {
      body: { business_id: businessId, chatbot_id: chatbotId, phase: "train" },
    }).catch(e => console.error("train error:", e));
  };

  // ── Poll progress ──
  useEffect(() => {
    if ((phase !== "fetching" && phase !== "creating") || !chatbotId) return;

    const poll = async () => {
      try {
        const { data: prog } = await supabase
          .from("scraping_progress")
          .select("*")
          .eq("chatbot_id", chatbotId)
          .single();

        if (!prog) return;

        const phasePct: Record<string, number> = {
          running: 30, extracting: 60, analyzed: 100,
          embedding: 70, generating_prompts: 88, done: 100, error: 0,
        };
        setProgressPct(phasePct[prog.status || "running"] ?? 15);
        setProgressTitle(prog.current_title || "Processing...");

        // Analyze done → show preview
        if (prog.status === "analyzed" && phase === "fetching") {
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
          setTimeout(() => navigate("/dashboard/agent", { replace: true }), 1200);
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
    const interval = setInterval(poll, 2000);
    return () => clearInterval(interval);
  }, [phase, chatbotId, businessId, navigate, toast]);

  const circumference = 2 * Math.PI * 44;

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

        {/* ── Phase: Fetching (spinner) ── */}
        {phase === "fetching" && (
          <div className="space-y-6 text-center animate-in fade-in duration-300">
            <div className="relative w-36 h-36 mx-auto">
              <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
                <circle cx="50" cy="50" r="44" fill="none" strokeWidth="6" className="stroke-muted" />
                <circle
                  cx="50" cy="50" r="44" fill="none" strokeWidth="6"
                  className="stroke-primary transition-all duration-700"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={circumference - (circumference * progressPct) / 100}
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <Loader2 className="h-8 w-8 text-primary animate-spin" />
              </div>
            </div>
            <div>
              <p className="font-medium text-foreground">Fetching your website...</p>
              <p className="text-sm text-muted-foreground mt-1 animate-pulse">{progressTitle}</p>
            </div>
          </div>
        )}

        {/* ── Phase: Preview extracted content ── */}
        {phase === "preview" && extractedContent && (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="text-center space-y-1">
              <div className="flex items-center justify-center gap-2 text-primary">
                <Check className="h-5 w-5" />
                <span className="font-medium text-sm">Website analyzed successfully</span>
              </div>
              <h2 className="font-heading text-2xl">Here's what we found</h2>
            </div>

            {/* Business card */}
            <div className="bg-muted/50 rounded-2xl p-5 border border-border space-y-4">
              {extractedContent.business_name && (
                <div>
                  <p className="font-heading text-lg text-foreground">{extractedContent.business_name}</p>
                  {extractedContent.tagline && (
                    <p className="text-sm text-muted-foreground italic">"{extractedContent.tagline}"</p>
                  )}
                </div>
              )}

              {extractedContent.description && (
                <p className="text-sm text-muted-foreground leading-relaxed">{extractedContent.description}</p>
              )}

              {/* Info rows */}
              <div className="border border-border rounded-xl overflow-hidden">
                {[
                  { label: "Industry", value: extractedContent.industry },
                  { label: "Tone", value: extractedContent.tone },
                  { label: "Audience", value: extractedContent.target_audience },
                  { label: "Phone", value: extractedContent.contact?.phone },
                  { label: "Email", value: extractedContent.contact?.email },
                ].filter(r => r.value).map((row, i) => (
                  <div key={i} className={`flex gap-3 px-4 py-2.5 text-sm ${i % 2 === 0 ? "bg-background" : ""}`}>
                    <span className="font-medium text-foreground w-24 shrink-0">{row.label}</span>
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

            <Button onClick={handleCreateAgent} className="rounded-xl w-full h-12 text-base gap-2 shadow-md">
              <Bot className="h-4 w-4" /> Create My AI Agent
            </Button>
          </div>
        )}

        {/* ── Phase: Creating agent (spinner) ── */}
        {phase === "creating" && (
          <div className="space-y-6 text-center animate-in fade-in duration-300">
            <div className="mx-auto w-28 h-28 relative">
              <div className="absolute inset-0 border-4 border-muted rounded-full" />
              <div className="absolute inset-0 border-4 border-primary rounded-full border-t-transparent animate-spin" />
              <div className="absolute inset-0 flex items-center justify-center">
                <Bot className="h-10 w-10 text-primary animate-pulse" />
              </div>
            </div>
            <div>
              <h2 className="font-heading text-xl">Creating your AI agent...</h2>
              <p className="text-sm text-muted-foreground mt-2 animate-pulse">{progressTitle}</p>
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
      </div>
    </div>
  );
}
