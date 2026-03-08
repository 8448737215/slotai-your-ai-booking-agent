import { useScrollFadeIn } from "@/hooks/use-scroll-fade";
import { Globe, Phone, Brain, CalendarDays, BarChart3, Bell, Bot, Sparkles } from "lucide-react";

const features = [
  {
    icon: Globe,
    title: "Web Chat Widget",
    desc: "Embed an AI chat widget on any website. Answers questions and books appointments instantly.",
    accent: "bg-blue/8 text-blue",
    span: "md:col-span-2",
  },
  {
    icon: Phone,
    title: "Voice AI Agent",
    desc: "AI answers phone calls, handles FAQs and books appointments in natural voice — 24/7.",
    accent: "bg-green/8 text-green",
    span: "",
  },
  {
    icon: Brain,
    title: "Trained on YOUR Content",
    desc: "Scrapes your entire website automatically. Knows everything about your business.",
    accent: "bg-amber/8 text-amber",
    span: "",
  },
  {
    icon: CalendarDays,
    title: "Smart Scheduling",
    desc: "Real-time availability. No double bookings. Auto-confirms instantly.",
    accent: "bg-green/8 text-green",
    span: "md:col-span-2",
  },
  {
    icon: BarChart3,
    title: "Analytics Dashboard",
    desc: "Track every conversation, booking, and customer interaction in real-time.",
    accent: "bg-blue/8 text-blue",
    span: "",
  },
  {
    icon: Bell,
    title: "Voice Reminders",
    desc: "Automatic appointment reminders via voice call. Reduce no-shows by 80%.",
    accent: "bg-amber/8 text-amber",
    span: "",
  },
  {
    icon: Bot,
    title: "Multi-Language",
    desc: "Speaks English and Hindi fluently. More languages coming soon.",
    accent: "bg-blue/8 text-blue",
    span: "",
  },
];

export default function FeaturesGrid() {
  const ref = useScrollFadeIn();

  return (
    <section ref={ref} id="features" className="fade-in-section py-24 md:py-32">
      <div className="max-w-6xl mx-auto px-6">
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 border border-border rounded-full px-4 py-1.5 mb-6 bg-card shadow-sm">
            <Sparkles className="w-3.5 h-3.5 text-amber" />
            <span className="text-sm text-muted-foreground">Features</span>
          </div>
          <h2 className="font-heading text-3xl sm:text-4xl md:text-5xl mb-4">
            Everything you need to
            <br className="hidden sm:block" />
            <span className="italic">automate bookings.</span>
          </h2>
          <p className="text-muted-foreground text-lg max-w-xl mx-auto">
            A complete AI platform that handles chats, calls, and appointments so you can focus on what matters.
          </p>
        </div>

        {/* Bento grid */}
        <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-4">
          {features.map((f) => (
            <div
              key={f.title}
              className={`group rounded-2xl border border-border bg-card p-7 hover:shadow-lg hover:-translate-y-1 transition-all duration-300 relative overflow-hidden ${f.span}`}
            >
              {/* Hover gradient */}
              <div className="absolute inset-0 bg-gradient-to-br from-foreground/[0.01] to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

              <div className="relative">
                <div className={`w-12 h-12 rounded-2xl ${f.accent} flex items-center justify-center mb-5`}>
                  <f.icon className="w-5 h-5" />
                </div>
                <h3 className="text-base font-semibold mb-2">{f.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{f.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
