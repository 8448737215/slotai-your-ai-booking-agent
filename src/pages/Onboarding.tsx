import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { Zap, Globe, Sparkles, Code2, Plus, Trash2, Check, Loader2, Copy } from "lucide-react";

const INDUSTRIES = [
  { value: "salon", label: "💇 Salon & Spa" },
  { value: "clinic", label: "🏥 Clinic & Healthcare" },
  { value: "restaurant", label: "🍽️ Restaurant" },
  { value: "fitness", label: "🏋️ Fitness & Gym" },
  { value: "coaching", label: "📚 Coaching & Tutoring" },
  { value: "other", label: "🏢 Other" },
];

const DURATIONS = [15, 20, 30, 45, 60, 90, 120];
const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

const TIME_OPTIONS = Array.from({ length: 28 }, (_, i) => {
  const h = Math.floor(i / 2) + 7;
  const m = i % 2 === 0 ? "00" : "30";
  return `${h.toString().padStart(2, "0")}:${m}`;
});

interface Service { name: string; duration: number; price: string }
interface DayAvailability { active: boolean; start: string; end: string }

interface TrainingProgress {
  percentage: number;
  pagesFound: number;
  pagesScraped: number;
  currentTitle: string;
  status: string;
}

interface ExtractedContent {
  keywords?: string[];
  suggested_keywords?: string[];
  about?: string;
  description?: string;
  features?: string[];
}

export default function Onboarding() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [step, setStep] = useState(1);
  const [saving, setSaving] = useState(false);
  const [businessId, setBizId] = useState<string | null>(null);
  const [chatbotId, setChatbotId] = useState<string | null>(null);

  // Step 1
  const [bizName, setBizName] = useState("");
  const [website, setWebsite] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [industry, setIndustry] = useState("");

  // Step 2
  const [services, setServices] = useState<Service[]>([{ name: "", duration: 30, price: "" }]);

  // Step 3
  const [availability, setAvailability] = useState<DayAvailability[]>(
    DAYS.map((_, i) => ({ active: i !== 0, start: "10:00", end: i === 6 ? "18:00" : "19:00" }))
  );
  const [slotDuration, setSlotDuration] = useState(30);
  const [bufferTime, setBufferTime] = useState(0);

  // Step 4 — Training
  const [scraping, setScraping] = useState(false);
  const [progress, setProgress] = useState<TrainingProgress>({
    percentage: 0, pagesFound: 0, pagesScraped: 0, currentTitle: "", status: "idle",
  });
  const [recentPages, setRecentPages] = useState<{ url: string; title: string | null }[]>([]);
  const [extractedContent, setExtractedContent] = useState<ExtractedContent | null>(null);
  const [trainingError, setTrainingError] = useState("");

  // Step 5
  const [copied, setCopied] = useState(false);

  const saveStep1 = async () => {
    if (!bizName || !industry) { toast({ title: "Please fill required fields", variant: "destructive" }); return; }
    setSaving(true);
    // Normalize URL before saving
    let normalizedUrl = website;
    if (normalizedUrl && !normalizedUrl.startsWith("http")) {
      normalizedUrl = `https://${normalizedUrl}`;
    }
    const { data, error } = await supabase
      .from("businesses")
      .insert({ user_id: user!.id, name: bizName, website_url: normalizedUrl, phone, address, industry, onboarding_step: 2 })
      .select("id")
      .single();
    setSaving(false);
    if (error) { toast({ title: "Error", description: error.message, variant: "destructive" }); return; }
    setBizId(data.id);

    // Create chatbot record
    const { data: chatbot } = await supabase.from("chatbots").insert({ business_id: data.id, name: `${bizName} Assistant` }).select("id").single();
    if (chatbot) setChatbotId(chatbot.id);

    setStep(2);
  };

  const saveStep2 = async () => {
    const valid = services.filter(s => s.name.trim());
    if (valid.length === 0) { toast({ title: "Add at least one service", variant: "destructive" }); return; }
    setSaving(true);
    const rows = valid.map(s => ({
      business_id: businessId!,
      name: s.name,
      duration_minutes: s.duration,
      price: s.price ? parseFloat(s.price) : null,
    }));
    const { error } = await supabase.from("services").insert(rows);
    await supabase.from("businesses").update({ onboarding_step: 3 }).eq("id", businessId!);
    setSaving(false);
    if (error) { toast({ title: "Error", description: error.message, variant: "destructive" }); return; }
    setStep(3);
  };

  const saveStep3 = async () => {
    setSaving(true);
    const rows = availability.map((d, i) => ({
      business_id: businessId!,
      day_of_week: i,
      start_time: d.start,
      end_time: d.end,
      is_active: d.active,
    }));
    await supabase.from("availability").insert(rows);
    await supabase.from("businesses").update({ slot_duration: slotDuration, buffer_time: bufferTime, onboarding_step: 4 }).eq("id", businessId!);
    setSaving(false);
    setStep(4);
    startTraining();
  };

  const startTraining = async () => {
    if (!businessId || !website) {
      setProgress(p => ({ ...p, status: "done", percentage: 100 }));
      await supabase.from("businesses").update({ onboarding_step: 5 }).eq("id", businessId!);
      setTimeout(() => setStep(5), 1000);
      return;
    }

    const cbId = chatbotId;
    if (!cbId) {
      const { data: cb } = await supabase.from("chatbots").select("id").eq("business_id", businessId!).single();
      if (!cb) { toast({ title: "Chatbot not found", variant: "destructive" }); return; }
      setChatbotId(cb.id);
    }

    setScraping(true);
    setTrainingError("");
    setProgress({ percentage: 5, pagesFound: 0, pagesScraped: 0, currentTitle: "Starting crawler...", status: "running" });

    try {
      // Fire the edge function (don't await the full result — poll progress instead)
      supabase.functions.invoke("scrape-train", {
        body: { business_id: businessId, chatbot_id: chatbotId || (await supabase.from("chatbots").select("id").eq("business_id", businessId!).single()).data?.id },
      }).then(({ error }) => {
        if (error) console.error("scrape-train error:", error);
      }).catch(e => console.error("scrape-train invoke error:", e));
    } catch (err: any) {
      console.error("Training invoke failed:", err);
    }
  };

  // Poll progress while scraping
  useEffect(() => {
    if (!scraping || !chatbotId) return;

    const poll = async () => {
      try {
        // Poll scraping_progress table directly
        const { data: prog } = await supabase
          .from("scraping_progress")
          .select("*")
          .eq("chatbot_id", chatbotId)
          .single();

        if (prog) {
          const phasePct: Record<string, number> = {
            running: 0, extracting: 65, embedding: 75, generating_prompts: 88, done: 100, error: 0,
          };
          let pct = phasePct[prog.status || "running"] ?? 0;
          if (prog.status === "running") {
            const ratio = (prog.pages_scraped || 0) / Math.min(Math.max(prog.pages_found || 1, 1), 30);
            pct = Math.min(60, Math.round(ratio * 60));
          }

          setProgress({
            percentage: pct,
            pagesFound: prog.pages_found || 0,
            pagesScraped: prog.pages_scraped || 0,
            currentTitle: prog.current_title || "",
            status: prog.status || "running",
          });

          if (prog.status === "done") {
            setScraping(false);
            await supabase.from("businesses").update({ onboarding_step: 5 }).eq("id", businessId!);
            setTimeout(() => setStep(5), 2000);
          }
          if (prog.status === "error") {
            setScraping(false);
            setTrainingError(prog.current_title || "Training failed");
            await supabase.from("businesses").update({ onboarding_step: 5 }).eq("id", businessId!);
            setTimeout(() => setStep(5), 3000);
          }
        }

        // Get recent scraped pages
        const { data: pages } = await supabase
          .from("scraped_pages")
          .select("url, title")
          .eq("chatbot_id", chatbotId)
          .order("scraped_at", { ascending: false })
          .limit(8);
        if (pages?.length) setRecentPages(pages);

        // Get website analysis if available
        const { data: chatbot } = await supabase
          .from("chatbots")
          .select("website_analysis")
          .eq("id", chatbotId)
          .single();
        if (chatbot?.website_analysis && typeof chatbot.website_analysis === "object" && Object.keys(chatbot.website_analysis as any).length > 2) {
          setExtractedContent(chatbot.website_analysis as any);
        }
      } catch (e) {
        console.error("Poll error:", e);
      }
    };

    poll();
    const interval = setInterval(poll, 2000);
    return () => clearInterval(interval);
  }, [scraping, chatbotId, businessId]);

  const finishOnboarding = async () => {
    await supabase.from("businesses").update({ onboarding_completed: true }).eq("id", businessId!);
    navigate("/dashboard");
  };

  const copyEmbed = () => {
    navigator.clipboard.writeText(`<script src="https://cdn.slotai.in/widget.js" data-bot-id="${chatbotId || businessId}"></script>`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const addService = () => setServices(prev => [...prev, { name: "", duration: 30, price: "" }]);
  const removeService = (i: number) => setServices(prev => prev.filter((_, idx) => idx !== i));
  const updateService = (i: number, field: keyof Service, value: string | number) =>
    setServices(prev => prev.map((s, idx) => idx === i ? { ...s, [field]: value } : s));

  const updateDay = (i: number, field: keyof DayAvailability, value: any) =>
    setAvailability(prev => prev.map((d, idx) => idx === i ? { ...d, [field]: value } : d));

  const steps = [
    { num: 1, label: "Business Info" },
    { num: 2, label: "Your Services" },
    { num: 3, label: "Set Availability" },
    { num: 4, label: "Train Your AI" },
    { num: 5, label: "Get Embed Code" },
  ];

  const circumference = 2 * Math.PI * 44;
  const statusLabels: Record<string, string> = {
    idle: "Ready to analyze your website",
    running: "Finding & scraping pages...",
    extracting: "Extracting content with AI...",
    embedding: "Building knowledge base...",
    generating_prompts: "Generating AI system prompt...",
    done: "✅ Training complete!",
    error: "❌ Error occurred",
  };

  return (
    <div className="min-h-screen flex">
      {/* Left sidebar — step indicator */}
      <div className="hidden lg:flex w-72 bg-[hsl(var(--surface-dark))] text-[hsl(var(--surface-dark-foreground))] flex-col p-8">
        <div className="flex items-center gap-2 mb-12">
          <Zap className="h-5 w-5" />
          <span className="font-heading text-xl">Slot</span>
          <span className="font-mono font-bold text-xl">AI</span>
        </div>
        <div className="space-y-6">
          {steps.map((s) => (
            <div key={s.num} className="flex items-center gap-3">
              <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-medium border ${
                s.num < step ? "bg-white text-black border-white"
                  : s.num === step ? "border-white text-white animate-pulse"
                  : "border-[hsl(var(--sidebar-muted))] text-[hsl(var(--sidebar-muted))]"
              }`}>
                {s.num < step ? <Check className="h-3 w-3" /> : s.num}
              </div>
              <span className={`text-sm ${s.num <= step ? "text-white" : "text-[hsl(var(--sidebar-muted))]"}`}>
                {s.label}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Right — form area */}
      <div className="flex-1 flex items-start justify-center p-6 lg:p-12 bg-background overflow-y-auto">
        <div className="w-full max-w-lg">
          {/* Mobile step indicator */}
          <div className="lg:hidden flex items-center gap-2 mb-6">
            {steps.map((s) => (
              <div key={s.num} className={`h-1.5 flex-1 rounded-full ${s.num <= step ? "bg-foreground" : "bg-muted"}`} />
            ))}
          </div>

          {/* Step 1 */}
          {step === 1 && (
            <div className="space-y-6">
              <h2 className="font-heading text-2xl">Tell us about your business.</h2>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label>Business name *</Label>
                  <Input value={bizName} onChange={e => setBizName(e.target.value)} className="rounded-xl" placeholder="Glam Studio" />
                </div>
                <div className="space-y-2">
                  <Label>Website URL</Label>
                  <Input value={website} onChange={e => setWebsite(e.target.value)} className="rounded-xl" placeholder="https://yoursite.com" />
                  <p className="text-xs text-muted-foreground">We'll use this to train your AI</p>
                </div>
                <div className="space-y-2">
                  <Label>Phone number</Label>
                  <Input value={phone} onChange={e => setPhone(e.target.value)} className="rounded-xl" placeholder="+91 98765 43210" />
                </div>
                <div className="space-y-2">
                  <Label>Address</Label>
                  <Input value={address} onChange={e => setAddress(e.target.value)} className="rounded-xl" placeholder="123 Main St, Delhi" />
                </div>
                <div className="space-y-2">
                  <Label>Industry *</Label>
                  <Select value={industry} onValueChange={setIndustry}>
                    <SelectTrigger className="rounded-xl"><SelectValue placeholder="Select industry" /></SelectTrigger>
                    <SelectContent>
                      {INDUSTRIES.map(i => <SelectItem key={i.value} value={i.value}>{i.label}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <Button onClick={saveStep1} disabled={saving} className="rounded-xl">
                {saving ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null} Continue →
              </Button>
            </div>
          )}

          {/* Step 2 */}
          {step === 2 && (
            <div className="space-y-6">
              <h2 className="font-heading text-2xl">What services do you offer?</h2>
              <div className="space-y-3">
                {services.map((s, i) => (
                  <div key={i} className="flex gap-2 items-end">
                    <div className="flex-1 space-y-1">
                      <Label className="text-xs">Service</Label>
                      <Input value={s.name} onChange={e => updateService(i, "name", e.target.value)} className="rounded-xl" placeholder="Haircut" />
                    </div>
                    <div className="w-28 space-y-1">
                      <Label className="text-xs">Duration</Label>
                      <Select value={String(s.duration)} onValueChange={v => updateService(i, "duration", Number(v))}>
                        <SelectTrigger className="rounded-xl"><SelectValue /></SelectTrigger>
                        <SelectContent>
                          {DURATIONS.map(d => <SelectItem key={d} value={String(d)}>{d} min</SelectItem>)}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="w-24 space-y-1">
                      <Label className="text-xs">Price</Label>
                      <Input value={s.price} onChange={e => updateService(i, "price", e.target.value)} className="rounded-xl" placeholder="₹300" />
                    </div>
                    {services.length > 1 && (
                      <Button variant="ghost" size="icon" onClick={() => removeService(i)} className="shrink-0 text-muted-foreground">
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                ))}
              </div>
              <Button variant="outline" onClick={addService} className="rounded-xl gap-1"><Plus className="h-3 w-3" /> Add another service</Button>
              <div className="flex gap-3">
                <Button variant="outline" onClick={() => setStep(1)} className="rounded-xl">← Back</Button>
                <Button onClick={saveStep2} disabled={saving} className="rounded-xl">
                  {saving ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null} Continue →
                </Button>
              </div>
            </div>
          )}

          {/* Step 3 */}
          {step === 3 && (
            <div className="space-y-6">
              <h2 className="font-heading text-2xl">When are you open?</h2>
              <div className="flex gap-4">
                <div className="space-y-1">
                  <Label className="text-xs">Slot duration</Label>
                  <Select value={String(slotDuration)} onValueChange={v => setSlotDuration(Number(v))}>
                    <SelectTrigger className="rounded-xl w-32"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {DURATIONS.map(d => <SelectItem key={d} value={String(d)}>{d} min</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1">
                  <Label className="text-xs">Buffer time</Label>
                  <Select value={String(bufferTime)} onValueChange={v => setBufferTime(Number(v))}>
                    <SelectTrigger className="rounded-xl w-32"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {[0, 5, 10, 15, 30].map(d => <SelectItem key={d} value={String(d)}>{d} min</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="space-y-2">
                {DAYS.map((day, i) => (
                  <div key={day} className="flex items-center gap-3">
                    <Switch checked={availability[i].active} onCheckedChange={v => updateDay(i, "active", v)} />
                    <span className="w-20 text-sm">{day.slice(0, 3)}</span>
                    {availability[i].active ? (
                      <>
                        <Select value={availability[i].start} onValueChange={v => updateDay(i, "start", v)}>
                          <SelectTrigger className="rounded-xl w-28"><SelectValue /></SelectTrigger>
                          <SelectContent>{TIME_OPTIONS.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent>
                        </Select>
                        <span className="text-muted-foreground text-sm">to</span>
                        <Select value={availability[i].end} onValueChange={v => updateDay(i, "end", v)}>
                          <SelectTrigger className="rounded-xl w-28"><SelectValue /></SelectTrigger>
                          <SelectContent>{TIME_OPTIONS.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent>
                        </Select>
                      </>
                    ) : (
                      <span className="text-sm text-muted-foreground">Closed</span>
                    )}
                  </div>
                ))}
              </div>
              <div className="flex gap-3">
                <Button variant="outline" onClick={() => setStep(2)} className="rounded-xl">← Back</Button>
                <Button onClick={saveStep3} disabled={saving} className="rounded-xl">
                  {saving ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null} Continue →
                </Button>
              </div>
            </div>
          )}

          {/* Step 4 — Training with circular progress */}
          {step === 4 && (
            <div className="space-y-6 text-center">
              {/* Business logo + name */}
              <div className="flex flex-col items-center gap-3">
                <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center text-2xl font-heading text-primary">
                  {bizName?.[0]?.toUpperCase() || "A"}
                </div>
                <h2 className="font-heading text-xl">{bizName}</h2>
              </div>

              {/* Status text */}
              <p className="text-sm text-muted-foreground">
                {statusLabels[progress.status] || "Processing..."}
              </p>

              {/* Circular progress */}
              <div className="relative w-40 h-40 mx-auto">
                <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
                  <circle cx="50" cy="50" r="44" fill="none" strokeWidth="6" className="stroke-muted" />
                  <circle
                    cx="50" cy="50" r="44" fill="none" strokeWidth="6"
                    className="stroke-primary transition-all duration-700"
                    strokeLinecap="round"
                    strokeDasharray={circumference}
                    strokeDashoffset={circumference - (circumference * progress.percentage) / 100}
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-3xl font-bold text-foreground">{progress.percentage}%</span>
                  {progress.pagesScraped > 0 && (
                    <span className="text-xs text-muted-foreground">{progress.pagesScraped} pages</span>
                  )}
                </div>
              </div>

              {/* Stats */}
              {progress.pagesFound > 0 && (
                <div className="flex justify-center gap-8 text-sm">
                  <div>
                    <p className="text-lg font-bold text-foreground">{progress.pagesFound}</p>
                    <p className="text-muted-foreground text-xs">Found</p>
                  </div>
                  <div>
                    <p className="text-lg font-bold text-foreground">{progress.pagesScraped}</p>
                    <p className="text-muted-foreground text-xs">Scraped</p>
                  </div>
                </div>
              )}

              {/* Live pages list */}
              {recentPages.length > 0 && (
                <div className="text-left space-y-1 max-h-40 overflow-y-auto border border-border rounded-xl p-3">
                  {recentPages.map((p, i) => (
                    <div key={i} className="flex items-center gap-2 text-xs text-muted-foreground">
                      <Check className="h-3 w-3 text-green-500 shrink-0" />
                      <span className="truncate">{p.title || p.url}</span>
                    </div>
                  ))}
                </div>
              )}

              {/* Extracted Content Table */}
              {extractedContent && (
                <div className="text-left border border-border rounded-xl overflow-hidden">
                  {[
                    { label: "Keywords", value: extractedContent.keywords?.join(", ") },
                    { label: "Suggested Keywords", value: extractedContent.suggested_keywords?.join(", ") },
                    { label: "About", value: extractedContent.about || extractedContent.description },
                    { label: "Features", value: extractedContent.features?.join(", ") },
                  ].map((row, i) => (
                    <div key={i} className={`flex gap-3 p-3 text-sm ${i % 2 === 0 ? "bg-muted/50" : ""}`}>
                      <span className="font-medium text-foreground w-36 shrink-0">{row.label}</span>
                      <span className="text-muted-foreground">{row.value || "—"}</span>
                    </div>
                  ))}
                </div>
              )}

              {/* Error */}
              {trainingError && <p className="text-sm text-destructive">{trainingError}</p>}

              {/* Done state */}
              {progress.status === "done" && (
                <div className="space-y-1">
                  <p className="text-sm font-medium text-foreground">AI trained successfully! 🎉</p>
                  <p className="text-xs text-muted-foreground">Moving to next step...</p>
                </div>
              )}
            </div>
          )}

          {/* Step 5 */}
          {step === 5 && (
            <div className="space-y-6">
              <div className="text-center space-y-2">
                <p className="text-4xl">🎉</p>
                <h2 className="font-heading text-2xl">Your AI agent is ready!</h2>
              </div>
              <div className="bg-muted rounded-xl p-4 font-mono text-sm relative">
                <pre className="whitespace-pre-wrap text-muted-foreground">{`<script\n  src="https://cdn.slotai.in/widget.js"\n  data-bot-id="${chatbotId || businessId || "abc123"}">\n</script>`}</pre>
                <Button variant="outline" size="sm" onClick={copyEmbed} className="absolute top-2 right-2 rounded-lg gap-1">
                  {copied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                  {copied ? "Copied!" : "Copy"}
                </Button>
              </div>
              <p className="text-sm text-muted-foreground text-center">
                Paste this before the {"</body>"} tag on your website.
              </p>
              <div className="flex gap-3 justify-center">
                {["WordPress", "Wix", "Squarespace", "Shopify", "Webflow"].map(p => (
                  <span key={p} className="text-xs border border-border rounded-lg px-3 py-2 text-muted-foreground hover:bg-muted cursor-pointer">{p}</span>
                ))}
              </div>
              <Button onClick={finishOnboarding} className="w-full rounded-xl">Go to Dashboard →</Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
