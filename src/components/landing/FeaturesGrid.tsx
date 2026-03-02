import { useScrollFadeIn } from "@/hooks/use-scroll-fade";
import { Globe, Phone, Brain, CalendarDays, BarChart3, Zap, Shield, Users } from "lucide-react";

const features = [
  {
    icon: Globe,
    color: "text-orange-500",
    bg: "bg-orange-50",
    title: "Web Chat Widget",
    desc: "Embed a beautiful chat widget on any website. AI answers questions and books appointments instantly.",
  },
  {
    icon: Phone,
    color: "text-blue-500",
    bg: "bg-blue-50",
    title: "Voice AI Agent",
    desc: "Customers call your number. AI picks up, answers FAQs, and books appointments 24/7.",
  },
  {
    icon: Brain,
    color: "text-purple-500",
    bg: "bg-purple-50",
    title: "Trained on YOUR Content",
    desc: "Scrapes your entire website automatically. Knows your business, services, and pricing inside out.",
  },
  {
    icon: CalendarDays,
    color: "text-green-500",
    bg: "bg-green-50",
    title: "Smart Scheduling",
    desc: "Shows real-time available slots. No double bookings. Auto-confirms with customers instantly.",
  },
  {
    icon: BarChart3,
    color: "text-rose-500",
    bg: "bg-rose-50",
    title: "Full Analytics",
    desc: "See every chat, call, booking, and unanswered question in your powerful dashboard.",
  },
  {
    icon: Zap,
    color: "text-amber-500",
    bg: "bg-amber-50",
    title: "Works Everywhere",
    desc: "Salons, clinics, restaurants, coaches — if you take bookings, SlotAI is built for you.",
  },
  {
    icon: Shield,
    color: "text-indigo-500",
    bg: "bg-indigo-50",
    title: "Secure & Private",
    desc: "Bank-level encryption. Your customer data is safe, private, and fully GDPR compliant.",
  },
  {
    icon: Users,
    color: "text-teal-500",
    bg: "bg-teal-50",
    title: "Multi-Language Support",
    desc: "Your AI agent understands and responds in English, Hindi, and auto-detects the customer's language.",
  },
];

export default function FeaturesGrid() {
  const ref = useScrollFadeIn();

  return (
    <section ref={ref} id="features" className="fade-in-section py-20 md:py-28 bg-white">
      <div className="max-w-6xl mx-auto px-6">
        <div className="text-center mb-14">
          <div className="inline-flex items-center gap-2 bg-rose-50 text-rose-600 rounded-full px-4 py-1.5 text-sm font-medium mb-6">
            🚀 Features
          </div>
          <h2 className="font-heading text-3xl sm:text-4xl md:text-5xl mb-4">
            Everything your business needs
            <br className="hidden sm:block" /> to <span className="bg-gradient-to-r from-orange-500 to-rose-500 bg-clip-text text-transparent">book on autopilot.</span>
          </h2>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {features.map((f) => (
            <div
              key={f.title}
              className="group rounded-2xl border border-gray-100 bg-white p-6 hover:-translate-y-1 hover:shadow-xl hover:shadow-gray-100/50 transition-all duration-300"
            >
              <div className={`w-11 h-11 rounded-xl ${f.bg} flex items-center justify-center mb-4`}>
                <f.icon className={`w-5 h-5 ${f.color}`} />
              </div>
              <h3 className="text-base font-semibold mb-2">{f.title}</h3>
              <p className="text-sm text-gray-500 leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
