import { useScrollFadeIn } from "@/hooks/use-scroll-fade";
import { Globe, Sparkles, Code, ArrowRight } from "lucide-react";

const steps = [
  {
    num: "1",
    icon: Globe,
    color: "bg-orange-500",
    title: "Paste your website URL",
    desc: "SlotAI crawls your entire website — services, pricing, FAQs, hours — and learns everything about your business.",
    detail: "Auto-detects business type",
  },
  {
    num: "2",
    icon: Sparkles,
    color: "bg-rose-500",
    title: "AI creates your agent",
    desc: "In seconds, your custom AI agent is generated with a personality tailored to your industry and brand voice.",
    detail: "Ready in under 60 seconds",
  },
  {
    num: "3",
    icon: Code,
    color: "bg-indigo-500",
    title: "Embed & go live",
    desc: "Copy one line of code, paste it on your website. Your AI agent is live — chatting, booking, and converting visitors.",
    detail: "One-click integration",
  },
];

export default function HowItWorks() {
  const ref = useScrollFadeIn();

  return (
    <section ref={ref} id="how-it-works" className="fade-in-section py-20 md:py-28 bg-gradient-to-b from-gray-50 to-white">
      <div className="max-w-5xl mx-auto px-6">
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 bg-indigo-50 text-indigo-600 rounded-full px-4 py-1.5 text-sm font-medium mb-6">
            ⚡ Simple Setup
          </div>
          <h2 className="font-heading text-3xl sm:text-4xl md:text-5xl mb-4">
            Get started with your simple
            <br className="hidden sm:block" />
            <span className="bg-gradient-to-r from-orange-500 to-rose-500 bg-clip-text text-transparent">3 step process</span>
          </h2>
          <p className="text-gray-500 text-lg">
            No developers. No complex setup. Just paste and go.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8 relative">
          {/* Connecting arrows */}
          <div className="hidden md:flex absolute top-20 left-[33%] right-[33%] justify-around">
            <ArrowRight className="w-5 h-5 text-gray-300" />
            <ArrowRight className="w-5 h-5 text-gray-300" />
          </div>

          {steps.map((step) => (
            <div key={step.num} className="relative text-center group">
              <div className="bg-white rounded-2xl border border-gray-100 p-8 hover:shadow-xl hover:shadow-gray-100/50 hover:-translate-y-1 transition-all duration-300">
                {/* Step number */}
                <div className={`w-12 h-12 ${step.color} text-white rounded-2xl flex items-center justify-center mx-auto mb-6 text-lg font-bold shadow-lg`}>
                  {step.num}
                </div>
                <h3 className="text-lg font-semibold mb-3">{step.title}</h3>
                <p className="text-sm text-gray-500 leading-relaxed mb-4">{step.desc}</p>
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-gray-400 bg-gray-50 rounded-full px-3 py-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-green-400" />
                  {step.detail}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
