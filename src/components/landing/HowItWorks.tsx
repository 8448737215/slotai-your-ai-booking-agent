import { useScrollFadeIn } from "@/hooks/use-scroll-fade";
import { useState } from "react";
import { Globe, Brain, Rocket, Check } from "lucide-react";

const steps = [
  {
    id: "url",
    num: "01",
    label: "Add Your URL",
    icon: Globe,
    heading: "Paste your website URL",
    description: "Just enter your website address. Our AI crawler scans every page, understands your services, pricing, and brand voice.",
    bullets: ["Auto-discovers all pages", "Extracts services & pricing", "Learns your brand tone", "Works with any website"],
    visual: (
      <div className="rounded-[16px] border border-[rgba(255,255,255,0.07)] bg-[#0d0d0d] p-6">
        <div className="flex items-center gap-2 mb-4">
          <div className="w-2 h-2 rounded-full bg-brand animate-pulse-dot" />
          <span className="text-[11px] text-brand font-mono font-medium">Scanning...</span>
        </div>
        <div className="bg-[#1a1a1a] rounded-xl px-4 py-3 border border-[rgba(255,255,255,0.06)] mb-3">
          <span className="text-sm text-[#666] font-mono">https://yourbusiness.com</span>
        </div>
        <div className="space-y-2">
          {["Homepage", "Services", "About Us", "Contact"].map((page, i) => (
            <div key={page} className="flex items-center gap-2 text-xs">
              <Check className="w-3 h-3 text-green" />
              <span className="text-[#888]">{page}</span>
              <span className="ml-auto text-[10px] text-[#444] font-mono">{(i + 1) * 12}s</span>
            </div>
          ))}
        </div>
      </div>
    ),
  },
  {
    id: "learn",
    num: "02",
    label: "AI Learns",
    icon: Brain,
    heading: "AI trains on your content",
    description: "Our AI processes your entire website, building deep understanding of your business, services, FAQs, and booking flow.",
    bullets: ["Natural language processing", "Service & availability mapping", "FAQ auto-generation", "Custom personality training"],
    visual: (
      <div className="rounded-[16px] border border-[rgba(255,255,255,0.07)] bg-[#0d0d0d] p-6">
        <div className="flex items-center gap-2 mb-4">
          <Brain className="w-4 h-4 text-brand" />
          <span className="text-[11px] text-[#888] font-medium">Training AI Agent...</span>
        </div>
        <div className="space-y-3">
          {[
            { label: "Content Analysis", pct: 100 },
            { label: "Service Mapping", pct: 85 },
            { label: "FAQ Generation", pct: 60 },
          ].map((item) => (
            <div key={item.label}>
              <div className="flex justify-between text-[11px] mb-1.5">
                <span className="text-[#888]">{item.label}</span>
                <span className="text-brand font-mono">{item.pct}%</span>
              </div>
              <div className="h-1.5 bg-[#1a1a1a] rounded-full overflow-hidden">
                <div className="h-full bg-brand rounded-full" style={{ width: `${item.pct}%` }} />
              </div>
            </div>
          ))}
        </div>
      </div>
    ),
  },
  {
    id: "live",
    num: "03",
    label: "Go Live",
    icon: Rocket,
    heading: "Embed & go live instantly",
    description: "Copy two lines of code. Paste into your website. Your AI agent is live and handling bookings in minutes.",
    bullets: ["2-line embed code", "Works on any platform", "Instant activation", "Zero maintenance"],
    visual: (
      <div className="rounded-[16px] border border-[rgba(255,255,255,0.07)] bg-[#0d0d0d] p-6">
        <div className="flex items-center gap-2 mb-4">
          <Rocket className="w-4 h-4 text-green" />
          <span className="text-[11px] text-green font-medium">Live & Active</span>
        </div>
        <div className="bg-[#1a1a1a] rounded-xl p-4 border border-[rgba(255,255,255,0.06)] font-mono text-[11px] leading-relaxed">
          <span className="text-[#555]">{'<'}</span>
          <span className="text-brand">script</span>
          <span className="text-[#555]">{' src='}</span>
          <span className="text-green">"slotai.js"</span>
          <span className="text-[#555]">{'>'}</span>
          <br />
          <span className="text-[#555]">{'</'}</span>
          <span className="text-brand">script</span>
          <span className="text-[#555]">{'>'}</span>
        </div>
      </div>
    ),
  },
];

export default function HowItWorks() {
  const ref = useScrollFadeIn();
  const [activeTab, setActiveTab] = useState("url");
  const current = steps.find((s) => s.id === activeTab)!;

  return (
    <section ref={ref} id="how-it-works" className="fade-in-section py-24 md:py-32">
      <div className="max-w-5xl mx-auto px-6">
        <div className="text-center mb-14">
          <p className="text-xs uppercase tracking-[0.2em] text-[#555] font-semibold mb-4">HOW IT WORKS</p>
          <h2 className="font-heading text-3xl sm:text-4xl md:text-5xl text-white leading-[1.1] tracking-[-0.02em]">
            Three steps to
            <br className="hidden sm:block" />
            <span className="text-brand">fully automated bookings.</span>
          </h2>
        </div>

        <div className="flex justify-center gap-2 mb-12">
          {steps.map((step) => (
            <button
              key={step.id}
              onClick={() => setActiveTab(step.id)}
              className={`inline-flex items-center gap-2 text-sm font-medium px-5 py-3 rounded-full border transition-all duration-300 ${
                activeTab === step.id
                  ? "bg-brand text-white border-brand"
                  : "bg-transparent text-[#888] border-[rgba(255,255,255,0.08)] hover:border-[rgba(255,255,255,0.15)]"
              }`}
            >
              <step.icon className="w-4 h-4" />
              {step.label}
            </button>
          ))}
        </div>

        <div className="grid md:grid-cols-2 gap-10 items-center">
          <div>
            <div className="text-[80px] font-heading text-[#1a1a1a] leading-none mb-4">{current.num}</div>
            <h3 className="text-2xl font-heading text-white mb-3">{current.heading}</h3>
            <p className="text-sm text-[#888] leading-relaxed mb-6">{current.description}</p>
            <div className="space-y-3">
              {current.bullets.map((b) => (
                <div key={b} className="flex items-center gap-2.5">
                  <Check className="w-4 h-4 text-brand shrink-0" />
                  <span className="text-sm text-[#aaa]">{b}</span>
                </div>
              ))}
            </div>
          </div>
          <div>{current.visual}</div>
        </div>
      </div>
    </section>
  );
}
