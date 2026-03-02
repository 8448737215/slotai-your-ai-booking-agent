import { useScrollFadeIn } from "@/hooks/use-scroll-fade";
import { MessageSquare, Calendar, TrendingUp, Clock, Zap, BarChart3 } from "lucide-react";

const features = [
  {
    icon: MessageSquare,
    color: "from-orange-500 to-rose-500",
    bg: "bg-orange-50",
    title: "AI-Powered Conversations",
    desc: "Your AI agent engages visitors in natural conversation, answering every question about your business accurately.",
    stat: "24/7",
    statLabel: "Always online",
  },
  {
    icon: Calendar,
    color: "from-blue-500 to-indigo-500",
    bg: "bg-blue-50",
    title: "Smart Booking Flow",
    desc: "Collects all booking details — service, date, time, name, contact — through a smooth conversational flow.",
    stat: "90%",
    statLabel: "Booking rate",
  },
  {
    icon: TrendingUp,
    color: "from-green-500 to-emerald-500",
    bg: "bg-green-50",
    title: "Never Miss a Lead",
    desc: "Every visitor interaction is captured. No more missed chats, unanswered calls, or lost booking opportunities.",
    stat: "0",
    statLabel: "Missed chats",
  },
];

const miniFeatures = [
  { icon: Clock, text: "Responds in under 2 seconds" },
  { icon: Zap, text: "Trained on your entire website" },
  { icon: BarChart3, text: "Full analytics dashboard" },
];

export default function ProblemSolution() {
  const ref = useScrollFadeIn();

  return (
    <section ref={ref} className="fade-in-section py-20 md:py-28 bg-white">
      <div className="max-w-6xl mx-auto px-6">
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 bg-orange-50 text-orange-600 rounded-full px-4 py-1.5 text-sm font-medium mb-6">
            <Zap className="w-4 h-4" /> Why SlotAI
          </div>
          <h2 className="font-heading text-3xl sm:text-4xl md:text-5xl mb-4 leading-tight">
            Run your AI Agent 24/7 and
            <br className="hidden sm:block" />
            <span className="bg-gradient-to-r from-orange-500 to-rose-500 bg-clip-text text-transparent">never miss a customer.</span>
          </h2>
          <p className="text-gray-500 text-lg max-w-2xl mx-auto">
            Your AI agent works around the clock — answering questions, booking appointments, and engaging every single visitor on your website.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6 mb-12">
          {features.map((f) => (
            <div
              key={f.title}
              className="group relative rounded-2xl border border-gray-100 bg-white p-7 hover:-translate-y-1 hover:shadow-xl hover:shadow-gray-100 transition-all duration-300"
            >
              <div className={`w-12 h-12 rounded-xl ${f.bg} flex items-center justify-center mb-5`}>
                <f.icon className={`w-6 h-6 bg-gradient-to-r ${f.color} bg-clip-text`} style={{ color: f.color.includes("orange") ? "#f97316" : f.color.includes("blue") ? "#3b82f6" : "#22c55e" }} />
              </div>
              <h3 className="text-lg font-semibold mb-2">{f.title}</h3>
              <p className="text-sm text-gray-500 leading-relaxed mb-6">{f.desc}</p>
              <div className="flex items-baseline gap-2 pt-4 border-t border-gray-100">
                <span className="text-2xl font-heading font-bold">{f.stat}</span>
                <span className="text-xs text-gray-400 uppercase tracking-wide">{f.statLabel}</span>
              </div>
            </div>
          ))}
        </div>

        {/* Mini feature row */}
        <div className="flex flex-wrap justify-center gap-6 md:gap-12">
          {miniFeatures.map((mf) => (
            <div key={mf.text} className="flex items-center gap-2 text-sm text-gray-500">
              <div className="w-8 h-8 rounded-lg bg-gray-50 flex items-center justify-center">
                <mf.icon className="w-4 h-4 text-gray-400" />
              </div>
              {mf.text}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
