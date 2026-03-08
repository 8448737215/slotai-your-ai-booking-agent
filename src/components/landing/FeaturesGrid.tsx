import { useScrollFadeIn } from "@/hooks/use-scroll-fade";
import { Globe, Phone, Brain, CalendarDays, BarChart3, Bell, Bot, MessageSquare } from "lucide-react";

const features = [
  {
    icon: Globe,
    title: "Web Chat Widget",
    desc: "Embed an AI chat widget on any website. Answers questions and books appointments instantly.",
    span: "sm:col-span-2",
    visual: (
      <div className="mt-5 flex gap-2">
        <div className="flex-1 space-y-2">
          <div className="rounded-xl bg-muted/50 px-3 py-2 text-[11px] text-muted-foreground/70 w-fit">Hi! How can I help? 👋</div>
          <div className="rounded-xl bg-foreground/5 px-3 py-2 text-[11px] text-muted-foreground/50 w-fit ml-auto">Book a haircut</div>
          <div className="rounded-xl bg-muted/50 px-3 py-2 text-[11px] text-muted-foreground/70 w-fit">Sure! Tomorrow at 2 PM ✅</div>
        </div>
      </div>
    ),
  },
  {
    icon: Phone,
    title: "Voice AI Agent",
    desc: "AI answers phone calls, handles FAQs and books appointments in natural voice — 24/7.",
    span: "",
    visual: (
      <div className="mt-4 flex items-center justify-center">
        <div className="w-12 h-12 rounded-2xl bg-green/8 border border-green/15 flex items-center justify-center relative">
          <Phone className="w-5 h-5 text-green" />
          <div className="absolute -top-1 -right-1 w-3 h-3 rounded-full bg-green animate-pulse-dot" />
        </div>
      </div>
    ),
  },
  {
    icon: Brain,
    title: "Trained on YOUR Content",
    desc: "Scrapes your entire website automatically. Knows everything about your business.",
    span: "",
    visual: null,
  },
  {
    icon: CalendarDays,
    title: "Smart Scheduling",
    desc: "Real-time availability. No double bookings. Auto-confirms instantly.",
    span: "sm:col-span-2",
    visual: (
      <div className="mt-4 flex gap-2">
        {["10:00", "14:00", "16:30"].map((t) => (
          <div key={t} className="flex-1 rounded-xl border border-border/40 bg-muted/20 py-2 text-center text-[11px] text-muted-foreground/60 font-mono">{t}</div>
        ))}
      </div>
    ),
  },
  {
    icon: BarChart3,
    title: "Analytics Dashboard",
    desc: "Track every conversation, booking, and customer interaction in real-time.",
    span: "",
    visual: (
      <div className="mt-4 flex items-end gap-1.5 h-10">
        {[40, 65, 45, 80, 60, 90, 75].map((h, i) => (
          <div key={i} className="flex-1 bg-foreground/6 rounded-sm" style={{ height: `${h}%` }} />
        ))}
      </div>
    ),
  },
  {
    icon: Bell,
    title: "Voice Reminders",
    desc: "Automatic appointment reminders via voice call. Reduce no-shows by 80%.",
    span: "",
    visual: null,
  },
  {
    icon: Bot,
    title: "Multi-Language",
    desc: "Speaks English and Hindi fluently. More languages coming soon.",
    span: "",
    visual: null,
  },
];

export default function FeaturesGrid() {
  const ref = useScrollFadeIn();

  return (
    <section ref={ref} id="features" className="fade-in-section py-24 md:py-32">
      <div className="max-w-5xl mx-auto px-6">
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 rounded-full px-4 py-1.5 mb-6 bg-card border border-border/60 text-xs text-muted-foreground font-medium">
            Features
          </div>
          <h2 className="font-heading text-3xl sm:text-4xl md:text-5xl mb-4">
            Everything you need to
            <br className="hidden sm:block" />
            <span className="italic">automate bookings.</span>
          </h2>
          <p className="text-muted-foreground text-base max-w-lg mx-auto">
            A complete AI platform that handles chats, calls, and appointments so you can focus on what matters.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-4">
          {features.map((f) => (
            <div
              key={f.title}
              className={`group rounded-3xl border border-border/50 bg-card p-6 relative overflow-hidden hover:shadow-[0_12px_40px_-8px_hsl(var(--foreground)/0.06)] hover:border-border transition-all duration-500 ${f.span}`}
            >
              <div className="relative">
                <div className="w-11 h-11 rounded-2xl bg-muted/60 border border-border/40 flex items-center justify-center mb-4 group-hover:bg-foreground group-hover:border-foreground transition-all duration-500">
                  <f.icon className="w-5 h-5 text-foreground/50 group-hover:text-background transition-colors duration-500" />
                </div>
                <h3 className="text-[15px] font-semibold mb-1.5">{f.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{f.desc}</p>
                {f.visual}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
