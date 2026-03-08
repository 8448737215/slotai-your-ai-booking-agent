import { useScrollFadeIn } from "@/hooks/use-scroll-fade";
import { Globe, Phone, Brain, CalendarDays, BarChart3, Bell, Bot } from "lucide-react";

const features = [
  {
    icon: Globe,
    title: "Web Chat Widget",
    desc: "Embed an AI chat widget on any website. Answers questions and books appointments instantly.",
    span: "md:col-span-2",
  },
  {
    icon: Phone,
    title: "Voice AI Agent",
    desc: "AI answers phone calls, handles FAQs and books appointments in natural voice — 24/7.",
    span: "",
  },
  {
    icon: Brain,
    title: "Trained on YOUR Content",
    desc: "Scrapes your entire website automatically. Knows everything about your business.",
    span: "",
  },
  {
    icon: CalendarDays,
    title: "Smart Scheduling",
    desc: "Real-time availability. No double bookings. Auto-confirms instantly.",
    span: "md:col-span-2",
  },
  {
    icon: BarChart3,
    title: "Analytics Dashboard",
    desc: "Track every conversation, booking, and customer interaction in real-time.",
    span: "",
  },
  {
    icon: Bell,
    title: "Voice Reminders",
    desc: "Automatic appointment reminders via voice call. Reduce no-shows by 80%.",
    span: "",
  },
  {
    icon: Bot,
    title: "Multi-Language",
    desc: "Speaks English and Hindi fluently. More languages coming soon.",
    span: "",
  },
];

export default function FeaturesGrid() {
  const ref = useScrollFadeIn();

  return (
    <section ref={ref} id="features" className="fade-in-section py-24 md:py-32">
      <div className="max-w-5xl mx-auto px-6">
        <div className="text-center mb-16">
          <p className="text-[11px] uppercase tracking-[0.15em] text-muted-foreground/60 mb-4 font-medium">Features</p>
          <h2 className="font-heading text-3xl sm:text-4xl md:text-5xl mb-4">
            Everything you need to
            <br className="hidden sm:block" />
            <span className="italic">automate bookings.</span>
          </h2>
          <p className="text-muted-foreground text-base max-w-lg mx-auto">
            A complete AI platform that handles chats, calls, and appointments so you can focus on what matters.
          </p>
        </div>

        {/* Bento grid */}
        <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-3">
          {features.map((f) => (
            <div
              key={f.title}
              className={`group rounded-2xl border border-border/60 bg-card p-6 lift-card relative overflow-hidden ${f.span}`}
            >
              {/* Subtle hover gradient */}
              <div className="absolute inset-0 bg-gradient-to-br from-foreground/[0.01] via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700" />

              <div className="relative">
                <div className="w-10 h-10 rounded-xl bg-muted/80 border border-border/50 flex items-center justify-center mb-5">
                  <f.icon className="w-4.5 h-4.5 text-foreground/60" />
                </div>
                <h3 className="text-sm font-semibold mb-1.5">{f.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{f.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
