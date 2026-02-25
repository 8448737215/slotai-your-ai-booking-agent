import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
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

export default function Onboarding() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [step, setStep] = useState(1);
  const [saving, setSaving] = useState(false);
  const [businessId, setBizId] = useState<string | null>(null);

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

  // Step 4
  const [trainingProgress, setTrainingProgress] = useState(0);
  const [trainingPages, setTrainingPages] = useState<{ url: string; status: string }[]>([]);
  const [trainingDone, setTrainingDone] = useState(false);

  // Step 5
  const [copied, setCopied] = useState(false);

  const saveStep1 = async () => {
    if (!bizName || !industry) { toast({ title: "Please fill required fields", variant: "destructive" }); return; }
    setSaving(true);
    const { data, error } = await supabase
      .from("businesses")
      .insert({ user_id: user!.id, name: bizName, website_url: website, phone, address, industry, onboarding_step: 2 })
      .select("id")
      .single();
    setSaving(false);
    if (error) { toast({ title: "Error", description: error.message, variant: "destructive" }); return; }
    setBizId(data.id);

    // Create chatbot record
    await supabase.from("chatbots").insert({ business_id: data.id, name: `${bizName} Assistant` });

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
    startRealTraining();
  };

  const startRealTraining = async () => {
    if (!businessId || !website) {
      // No website — skip training
      setTrainingProgress(100);
      setTrainingDone(true);
      await supabase.from("businesses").update({ onboarding_step: 5 }).eq("id", businessId!);
      setTimeout(() => setStep(5), 1000);
      return;
    }

    // Get chatbot id
    const { data: chatbot } = await supabase
      .from("chatbots")
      .select("id")
      .eq("business_id", businessId!)
      .single();

    if (!chatbot) {
      toast({ title: "Chatbot not found", variant: "destructive" });
      return;
    }

    setTrainingPages([{ url: "Starting scraper...", status: "scraping" }]);
    setTrainingProgress(10);

    try {
      // Call the edge function
      const { data, error } = await supabase.functions.invoke("scrape-train", {
        body: { business_id: businessId, chatbot_id: chatbot.id },
      });

      if (error) throw error;

      // Show scraped pages
      const pages = data?.pages || [];
      setTrainingPages(
        pages.map((p: any) => ({ url: p.title || p.url, status: "scraped" }))
      );
      setTrainingProgress(100);
      setTrainingDone(true);

      await supabase.from("businesses").update({ onboarding_step: 5 }).eq("id", businessId!);
      setTimeout(() => setStep(5), 1500);
    } catch (err: any) {
      console.error("Training failed:", err);
      toast({ title: "Training error", description: err.message, variant: "destructive" });
      setTrainingPages([{ url: "Training failed. You can retrain from dashboard.", status: "error" }]);
      setTrainingProgress(100);
      setTrainingDone(true);
      // Still allow moving forward
      await supabase.from("businesses").update({ onboarding_step: 5 }).eq("id", businessId!);
      setTimeout(() => setStep(5), 2000);
    }
  };

  const finishOnboarding = async () => {
    await supabase.from("businesses").update({ onboarding_completed: true }).eq("id", businessId!);
    navigate("/dashboard");
  };

  const copyEmbed = () => {
    navigator.clipboard.writeText(`<script src="https://cdn.slotai.in/widget.js" data-bot-id="${businessId}"></script>`);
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

          {/* Step 4 */}
          {step === 4 && (
            <div className="space-y-6">
              <h2 className="font-heading text-2xl">Training your AI agent...</h2>
              <p className="text-sm text-muted-foreground">We're crawling your website and building your AI. This takes about 2 minutes.</p>
              <div className="border border-border rounded-xl p-4 space-y-2">
                {trainingPages.map((p, i) => (
                  <div key={i} className="flex items-center gap-2 text-sm">
                    <span>{p.status === "scraped" ? "✓" : p.status === "scraping" ? "⟳" : "○"}</span>
                    <span className={p.status === "scraped" ? "text-foreground" : "text-muted-foreground"}>{p.url}</span>
                    <span className="ml-auto text-xs text-muted-foreground">{p.status}</span>
                  </div>
                ))}
              </div>
              <div className="space-y-1">
                <div className="h-2 rounded-full bg-muted overflow-hidden">
                  <div className="h-full rounded-full bg-[hsl(var(--green))] transition-all duration-500" style={{ width: `${trainingProgress}%` }} />
                </div>
                <p className="text-xs text-muted-foreground">{trainingProgress}% — {trainingDone ? "Complete!" : "Your AI is learning about your business..."}</p>
              </div>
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
                <pre className="whitespace-pre-wrap text-muted-foreground">{`<script\n  src="https://cdn.slotai.in/widget.js"\n  data-bot-id="${businessId || "abc123"}">\n</script>`}</pre>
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
