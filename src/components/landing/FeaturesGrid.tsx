import { useScrollFadeIn } from "@/hooks/use-scroll-fade";
import { Globe, Phone, Brain, CalendarDays, BarChart3, Zap } from "lucide-react";

const features = [
  {
    icon: Globe,
    title: "Web Chat Widget",
    desc: "Embed a chat widget on any website. AI answers & books appointments instantly.",
  },
  {
    icon: Phone,
    title: "Voice AI Agent",
    desc: "Customers call your number. AI answers, books appointments, handles FAQs 24/7.",
  },
  {
    icon: Brain,
    title: "Trained on YOUR Content",
    desc: "Scrapes your entire website + subdomains automatically. Knows your business inside out.",
  },
  {
    icon: CalendarDays,
    title: "Smart Scheduling",
    desc: "Shows real-time available slots. No double bookings. Auto-confirms instantly.",
  },
  {
    icon: BarChart3,
    title: "Full Analytics",
    desc: "See every chat, call, booking, and unanswered question in your dashboard.",
  },
  {
    icon: Zap,
    title: "Works Everywhere",
    desc: "Salons, clinics, restaurants, coaches — if you book appointments, this is for you.",
  },
];

export default function FeaturesGrid() {
  const ref = useScrollFadeIn();

  return (
    <section ref={ref} id="features" className="fade-in-section py-20 md:py-28">
      <div className="max-w-6xl mx-auto px-6">
        <h2 className="font-heading text-3xl sm:text-4xl md:text-5xl text-center mb-14">
          Everything your business needs
          <br className="hidden sm:block" /> to book on autopilot.
        </h2>

        <div className="stagger-children visible grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {features.map((f) => (
            <div
              key={f.title}
              className="group rounded-xl border border-border bg-card p-7 hover:-translate-y-1 hover:shadow-md transition-all duration-300"
            >
              <div className="w-10 h-10 rounded-lg bg-primary text-primary-foreground flex items-center justify-center mb-4">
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
