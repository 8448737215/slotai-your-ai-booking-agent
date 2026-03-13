import { useState, useEffect, useRef } from "react";
import { Bot, Send, X, GripVertical, Loader2, Upload, Plus, Palette, Image as ImageIcon, Trash2, Eye, Sparkles, User, Scissors, Stethoscope, ChefHat, Briefcase, Dumbbell, GraduationCap, MessageCircle, Calendar } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { useBusiness } from "@/hooks/use-business";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

interface QuickPrompt {
  label: string;
  message: string;
}

const COLOR_PRESETS = [
  "#6ee7b7", "#60a5fa", "#f472b6", "#a78bfa",
  "#fbbf24", "#f87171", "#34d399", "#818cf8",
  "#fb923c", "#22d3ee", "#e879f9", "#000000",
];

const CHARACTERS = [
  { id: "default", label: "Default", icon: MessageCircle },
  { id: "concierge", label: "Concierge", icon: User },
  { id: "stylist", label: "Stylist", icon: Scissors },
  { id: "doctor", label: "Doctor", icon: Stethoscope },
  { id: "chef", label: "Chef", icon: ChefHat },
  { id: "agent", label: "Agent", icon: Briefcase },
  { id: "trainer", label: "Trainer", icon: Dumbbell },
  { id: "teacher", label: "Teacher", icon: GraduationCap },
] as const;

export default function Customize() {
  const { chatbot, refetchChatbot } = useBusiness();
  const { toast } = useToast();
  const [saving, setSaving] = useState(false);

  const [botName, setBotName] = useState("AI Booking Agent");
  const [welcome, setWelcome] = useState("Hi! I'm your AI booking assistant. How can I help? 🗓️");
  const [color, setColor] = useState("#6ee7b7");
  const [logoUrl, setLogoUrl] = useState("");
  const [prompts, setPrompts] = useState<QuickPrompt[]>([]);
  const [showBooking, setShowBooking] = useState(true);
  const [character, setCharacter] = useState("default");
  const [newPromptLabel, setNewPromptLabel] = useState("");
  const [newPromptMsg, setNewPromptMsg] = useState("");
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!chatbot) return;
    setBotName(chatbot.name || "AI Booking Agent");
    setWelcome(chatbot.welcome_message || "Hi! How can I help you today?");
    setColor(chatbot.primary_color || "#6ee7b7");
    setLogoUrl(chatbot.bot_avatar_url || "");
    setShowBooking(chatbot.show_booking ?? true);
    const rawChar = (chatbot as any).bot_character || "default";
    const validIds = CHARACTERS.map(c => c.id);
    setCharacter(validIds.includes(rawChar) ? rawChar : "default");

    const qp = chatbot.generated_quick_prompts as any[];
    if (qp?.length) {
      setPrompts(qp.map((p: any) => ({
        label: p.label || p,
        message: p.message || p.label || p,
      })));
    }
  }, [chatbot]);

  const isLight = (hex: string) => {
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    return (r * 0.299 + g * 0.587 + b * 0.114) > 150;
  };

  const textOnColor = isLight(color) ? "#0a0a0f" : "#ffffff";

  const addPrompt = () => {
    if (!newPromptLabel.trim()) return;
    setPrompts(prev => [...prev, {
      label: newPromptLabel.trim(),
      message: newPromptMsg.trim() || newPromptLabel.trim(),
    }]);
    setNewPromptLabel("");
    setNewPromptMsg("");
  };

  const removePrompt = (i: number) => {
    setPrompts(prev => prev.filter((_, j) => j !== i));
  };

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !chatbot) return;
    setUploadingLogo(true);
    try {
      const ext = file.name.split(".").pop();
      const path = `logos/${chatbot.id}.${ext}`;
      const { error } = await supabase.storage.from("avatars").upload(path, file, { upsert: true });
      if (error) throw error;
      const { data: { publicUrl } } = supabase.storage.from("avatars").getPublicUrl(path);
      setLogoUrl(publicUrl);
      toast({ title: "Logo uploaded!" });
    } catch (err: any) {
      // If bucket doesn't exist, just use a data URL
      const reader = new FileReader();
      reader.onload = () => setLogoUrl(reader.result as string);
      reader.readAsDataURL(file);
    }
    setUploadingLogo(false);
  };

  const save = async () => {
    if (!chatbot) return;
    setSaving(true);
    await supabase.from("chatbots").update({
      name: botName,
      welcome_message: welcome,
      primary_color: color,
      show_booking: showBooking,
      bot_avatar_url: logoUrl || null,
      bot_character: character,
      generated_quick_prompts: prompts as any,
    }).eq("id", chatbot.id);
    await refetchChatbot();
    setSaving(false);
    toast({ title: "✅ Widget settings saved!", description: "Changes will appear on your embedded widget." });
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
      <div className="lg:col-span-3 space-y-6">
        {/* Brand Identity */}
        <Card className="rounded-2xl border-border/50">
          <CardHeader className="pb-3">
            <div className="flex items-center gap-2">
              <Palette className="h-4 w-4 text-primary" />
              <CardTitle className="text-base font-body">Brand Identity</CardTitle>
            </div>
            <CardDescription className="text-xs">Customize how your AI agent looks on your website</CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Bot Name */}
              <div className="space-y-2">
                <Label className="text-sm font-medium">Agent Name</Label>
                <Input value={botName} onChange={e => setBotName(e.target.value)} className="rounded-xl" placeholder="Your AI Agent" />
              </div>

              {/* Logo */}
              <div className="space-y-2">
                <Label className="text-sm font-medium">Logo / Avatar</Label>
                <div className="flex items-center gap-2">
                  {logoUrl ? (
                    <div className="relative group">
                      <img src={logoUrl} alt="Logo" className="h-10 w-10 rounded-xl object-cover border" />
                      <button
                        onClick={() => setLogoUrl("")}
                        className="absolute -top-1 -right-1 bg-destructive text-white rounded-full w-4 h-4 flex items-center justify-center text-[10px] opacity-0 group-hover:opacity-100 transition-opacity"
                      >×</button>
                    </div>
                  ) : (
                    <div className="h-10 w-10 rounded-xl bg-muted flex items-center justify-center">
                      <ImageIcon className="h-4 w-4 text-muted-foreground" />
                    </div>
                  )}
                  <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleLogoUpload} />
                  <Button variant="outline" size="sm" className="rounded-xl text-xs" onClick={() => fileInputRef.current?.click()} disabled={uploadingLogo}>
                    {uploadingLogo ? <Loader2 className="h-3 w-3 animate-spin mr-1" /> : <Upload className="h-3 w-3 mr-1" />}
                    Upload
                  </Button>
                </div>
              </div>
            </div>

            {/* Character Picker */}
            <div className="space-y-3">
              <Label className="text-sm font-medium">AI Character</Label>
              <p className="text-xs text-muted-foreground">Choose an industry-specific character for your chat launcher & avatar. Custom logo overrides this.</p>
              <div className="grid grid-cols-4 gap-2">
                {CHARACTERS.map(ch => {
                  const Icon = ch.icon;
                  const selected = character === ch.id;
                  return (
                    <button
                      key={ch.id}
                      onClick={() => setCharacter(ch.id)}
                      className={`flex flex-col items-center gap-1.5 p-3 rounded-xl border-2 transition-all hover:scale-105 ${selected
                          ? "border-primary bg-primary/5 shadow-sm"
                          : "border-border/50 hover:border-primary/30"
                        }`}
                    >
                      <div
                        className={`w-10 h-10 rounded-full flex items-center justify-center transition-colors ${selected ? "bg-primary/15" : "bg-muted"
                          }`}
                      >
                        <Icon className="h-5 w-5" style={{ color: selected ? color : undefined }} />
                      </div>
                      <span className={`text-[10px] font-medium ${selected ? "text-primary" : "text-muted-foreground"}`}>
                        {ch.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Welcome Message */}
            <div className="space-y-2">
              <Label className="text-sm font-medium">Welcome Message</Label>
              <Textarea value={welcome} onChange={e => setWelcome(e.target.value)} className="rounded-xl text-sm" rows={2} placeholder="Hi! How can I help you today?" />
            </div>

            {/* Color Picker */}
            <div className="space-y-3">
              <Label className="text-sm font-medium">Brand Color</Label>
              <div className="flex items-center gap-3">
                <input type="color" value={color} onChange={e => setColor(e.target.value)} className="h-9 w-9 rounded-lg border cursor-pointer" />
                <Input value={color} onChange={e => setColor(e.target.value)} className="rounded-xl w-28 font-mono text-sm" />
              </div>
              <div className="flex flex-wrap gap-2">
                {COLOR_PRESETS.map(c => (
                  <button
                    key={c}
                    onClick={() => setColor(c)}
                    className="w-7 h-7 rounded-lg border-2 transition-all hover:scale-110"
                    style={{
                      background: c,
                      borderColor: color === c ? "white" : "transparent",
                      boxShadow: color === c ? `0 0 0 2px ${c}` : "none",
                    }}
                  />
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Quick Prompts */}
        <Card className="rounded-2xl border-border/50">
          <CardHeader className="pb-3">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-primary" />
              <CardTitle className="text-base font-body">Quick Prompts</CardTitle>
            </div>
            <CardDescription className="text-xs">
              Suggested questions shown to visitors. Auto-generated after training — you can add your own too.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {prompts.map((p, i) => (
              <div key={i} className="flex items-center gap-2 bg-muted/50 rounded-xl px-3 py-2.5 group">
                <GripVertical className="h-4 w-4 text-muted-foreground cursor-grab flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <span className="text-sm font-medium block truncate">{p.label}</span>
                  {p.message !== p.label && (
                    <span className="text-xs text-muted-foreground block truncate">{p.message}</span>
                  )}
                </div>
                <button onClick={() => removePrompt(i)} className="text-muted-foreground hover:text-destructive opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0">
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}

            {/* Add new prompt */}
            <div className="border border-dashed border-border rounded-xl p-3 space-y-2">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <Input
                  placeholder="Button label (e.g. 📅 Book Now)"
                  value={newPromptLabel}
                  onChange={e => setNewPromptLabel(e.target.value)}
                  className="rounded-lg text-sm"
                  onKeyDown={e => { if (e.key === "Enter") addPrompt(); }}
                />
                <Input
                  placeholder="Full message (optional)"
                  value={newPromptMsg}
                  onChange={e => setNewPromptMsg(e.target.value)}
                  className="rounded-lg text-sm"
                  onKeyDown={e => { if (e.key === "Enter") addPrompt(); }}
                />
              </div>
              <Button variant="outline" size="sm" className="rounded-lg text-xs w-full" onClick={addPrompt} disabled={!newPromptLabel.trim()}>
                <Plus className="h-3 w-3 mr-1" /> Add Prompt
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Booking */}
        <Card className="rounded-2xl border-border/50">
          <CardHeader className="pb-3">
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-primary" />
              <CardTitle className="text-base font-body">Booking Settings</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <Label className="text-sm font-medium">Enable booking flow in chat</Label>
                <p className="text-xs text-muted-foreground mt-0.5">AI will collect details and create appointments</p>
              </div>
              <Switch checked={showBooking} onCheckedChange={setShowBooking} />
            </div>
          </CardContent>
        </Card>

        <div className="flex gap-3">
          <Button className="rounded-xl" onClick={save} disabled={saving}>
            {saving && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
            Save Changes
          </Button>
        </div>
      </div>

      {/* ── LIVE PREVIEW ── */}
      <div className="lg:col-span-2">
        <Card className="rounded-2xl sticky top-24 border-border/50">
          <CardHeader className="pb-2">
            <div className="flex items-center gap-2">
              <Eye className="h-4 w-4 text-primary" />
              <CardTitle className="text-base font-body">Live Preview</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <div className="bg-[#f5f5f7] rounded-2xl p-4 min-h-[480px] relative flex flex-col items-end justify-end overflow-hidden">
              {/* Mock website bg */}
              <div className="absolute top-3 left-3 right-3 space-y-2 opacity-[0.06]">
                <div className="h-3 bg-black rounded w-32" />
                <div className="h-2 bg-black rounded w-48" />
                <div className="h-2 bg-black rounded w-40" />
              </div>

              {/* Widget preview — matches actual widget.js light theme */}
              <div className="w-full max-w-[300px] rounded-2xl overflow-hidden bg-white"
                style={{ border: "1px solid #e5e5ea", boxShadow: "0 12px 48px rgba(0,0,0,0.08)" }}>
                {/* Header */}
                <div className="p-3 flex items-center gap-2.5 bg-white" style={{ borderBottom: "1px solid #ebebf0" }}>
                  <div className="w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0 overflow-hidden"
                    style={{ background: "#f3f3f6", border: "2px solid #e5e5ea" }}>
                    {logoUrl ? (
                      <img src={logoUrl} alt="" className="w-full h-full object-cover rounded-full" />
                    ) : (
                      <span className="text-sm font-bold" style={{ color }}>{botName?.[0]?.toUpperCase() || "A"}</span>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <span className="text-xs font-bold text-gray-900 block truncate">{botName}</span>
                    <span className="text-[10px] text-gray-400 flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full inline-block bg-green-500" />
                      Your AI Assistant
                    </span>
                  </div>
                  <X className="h-3.5 w-3.5 text-gray-400" />
                </div>

                {/* Messages */}
                <div className="p-3 space-y-2 min-h-[130px]">
                  <div className="text-center">
                    <span className="text-[9px] text-gray-400 bg-gray-100 px-2 py-0.5 rounded-full">Today</span>
                  </div>
                  <div className="flex items-end gap-1.5">
                    <div className="w-5 h-5 rounded-full flex-shrink-0 flex items-center justify-content"
                      style={{ background: "#f3f3f6", border: "1px solid #e5e5ea" }}>
                      <span className="text-[7px] font-bold w-full text-center" style={{ color }}>{botName?.[0]?.toUpperCase() || "A"}</span>
                    </div>
                    <div className="text-[11px] text-gray-800 px-3 py-2 rounded-r-xl rounded-bl-xl max-w-[85%]"
                      style={{ background: "#f0f0f4" }}>
                      {welcome}
                    </div>
                  </div>
                  {/* Quick prompts */}
                  <div className="flex flex-wrap gap-1 mt-2 justify-end">
                    {prompts.slice(0, 3).map((p, i) => (
                      <span key={i} className="text-[9px] px-2.5 py-1 rounded-full text-gray-600 bg-white"
                        style={{ border: "1.5px solid #e0e0e6" }}>
                        {p.label}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Input */}
                <div className="p-2 flex gap-1.5 items-center bg-white" style={{ borderTop: "1px solid #ebebf0" }}>
                  <div className="h-7 w-7 rounded-full flex items-center justify-center flex-shrink-0"
                    style={{ background: color }}>
                    <svg className="h-3 w-3" viewBox="0 0 24 24" fill="none" stroke={textOnColor} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" /><polyline points="9 22 9 12 15 12 15 22" />
                    </svg>
                  </div>
                  <div className="flex-1 rounded-full px-2.5 py-1.5 text-[10px] text-gray-400"
                    style={{ border: "1.5px solid #e0e0e6" }}>
                    Type your message
                  </div>
                  <div className="h-7 w-7 rounded-full flex items-center justify-center flex-shrink-0">
                    <Send className="h-3 w-3" style={{ color }} />
                  </div>
                </div>

                {/* Footer */}
                <div className="text-center py-1" style={{ borderTop: "1px solid #f0f0f0" }}>
                  <span className="text-[8px] text-gray-400">Powered by <span style={{ color }} className="font-semibold">SlotAI</span></span>
                </div>
              </div>

              {/* FAB preview */}
              <div className="mt-3 self-end w-12 h-12 rounded-full flex items-center justify-center"
                style={{ background: color, boxShadow: `0 4px 20px ${color}40` }}>
                <Bot className="h-5 w-5" style={{ color: textOnColor }} />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
