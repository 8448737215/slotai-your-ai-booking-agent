import { useScrollFadeIn } from "@/hooks/use-scroll-fade";
import { Globe, Phone, Brain, CalendarDays, BarChart3, Zap, MessageSquare, Bell } from "lucide-react";

const features = [
  {
    icon: Globe,
    title: "Web Chat Widget",
    desc: "Embed a chat widget on any website. AI answers & books appointments instantly.",
    accent: "bg-blue/10 text-blue",
  },
  {
    icon: Phone,
    title: "Voice AI Agent",
    desc: "Customers call your number. AI answers, books appointments, handles FAQs 24/7.",
    accent: "bg-green/10 text-green",
  },
  {
    icon: Brain,
    title: "Trained on YOUR Content",
    desc: "Scrapes your entire website + subdomains automatically. Knows your business inside out.",
    accent: "bg-amber/10 text-amber",
  },
  {
    icon: CalendarDays,
    title: "Smart Scheduling",
    desc: "Shows real-time available slots. No double bookings. Auto-confirms instantly.",
    accent: "bg-green/10 text-green",
  },
  {
    icon: BarChart3,
    title: "Full Analytics",
    desc: "See every chat, call, booking, and unanswered question in your dashboard.",
    accent: "bg-blue/10 text-blue",
  },
  {
    icon: Bell,
    title: "Smart Reminders",
    desc: "Automatic appointment reminders via voice call. Reduce no-shows by 80%.",
    accent: "bg-amber/10 text-amber",
  },
];

export default function FeaturesGrid() {
  const ref = useScrollFadeIn();

  return (
    <section ref={ref} id="features" className="fade-in-section py-20 md:py-28">
      <div className="max-w-6xl mx-auto px-6">
        <div className="text-center mb-14">
          <p className="text-sm uppercase tracking-widest text-muted-foreground mb-3 font-medium">Features</p>
          <h2 className="font-heading text-3xl sm:text-4xl md:text-5xl mb-4">
            Run your AI Agents 24/7 and find
            <br className="hidden sm:block" /> warm leads everyday.
          </h2>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {features.map((f) => (
            <div
              key={f.title}
              className="group rounded-2xl border border-border bg-card p-7 hover:-translate-y-1 hover:shadow-md transition-all duration-300 relative overflow-hidden"
            >
              <div className="absolute top-0 right-0 w-24 h-24 bg-foreground/[0.01] rounded-full blur-2xl group-hover:w-32 group-hover:h-32 transition-all duration-500" />
              <div className={`w-11 h-11 rounded-xl ${f.accent} flex items-center justify-center mb-5`}>
                <f.icon className="w-5 h-5" />
              </div>
              <h3 className="text-base font-semibold mb-2">{f.title}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
