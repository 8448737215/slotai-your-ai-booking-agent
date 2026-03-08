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
      <div className="rounded-[16px] border border-foreground/[0.07] bg-muted p-6">
        <div className="flex items-center gap-2 mb-4">
          <div className="w-2 h-2 rounded-full bg-foreground animate-pulse-dot" />
          <span className="text-[11px] text-foreground font-mono font-medium">Scanning...</span>
        </div>
        <div className="bg-background rounded-xl px-4 py-3 border border-foreground/[0.06] mb-3">
          <span className="text-sm text-muted-foreground font-mono">https://yourbusiness.com</span>
        </div>
        <div className="space-y-2">
          {["Homepage", "Services", "About Us", "Contact"].map((page, i) => (
            <div key={page} className="flex items-center gap-2 text-xs">
              <Check className="w-3 h-3 text-green" />
              <span className="text-muted-foreground">{page}</span>
              <span className="ml-auto text-[10px] text-muted-foreground/50 font-mono">{(i + 1) * 12}s</span>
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
      <div className="rounded-[16px] border border-foreground/[0.07] bg-muted p-6">
        <div className="flex items-center gap-2 mb-4">
          <Brain className="w-4 h-4 text-foreground" />
          <span className="text-[11px] text-muted-foreground font-medium">Training AI Agent...</span>
        </div>
        <div className="space-y-3">
          {[
            { label: "Content Analysis", pct: 100 },
            { label: "Service Mapping", pct: 85 },
            { label: "FAQ Generation", pct: 60 },
          ].map((item) => (
            <div key={item.label}>
              <div className="flex justify-between text-[11px] mb-1.5">
                <span className="text-muted-foreground">{item.label}</span>
                <span className="text-foreground font-mono">{item.pct}%</span>
              </div>
              <div className="h-1.5 bg-foreground/[0.06] rounded-full overflow-hidden">
                <div className="h-full bg-foreground rounded-full" style={{ width: `${item.pct}%` }} />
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
      <div className="rounded-[16px] border border-foreground/[0.07] bg-muted p-6">
        <div className="flex items-center gap-2 mb-4">
          <Rocket className="w-4 h-4 text-green" />
          <span className="text-[11px] text-green font-medium">Live & Active</span>
        </div>
        <div className="bg-background rounded-xl p-4 border border-foreground/[0.06] font-mono text-[11px] leading-relaxed">
          <span className="text-muted-foreground">{'<'}</span>
          <span className="text-foreground">script</span>
          <span className="text-muted-foreground">{' src='}</span>
          <span className="text-green">"slotai.js"</span>
          <span className="text-muted-foreground">{'>'}</span>
          <br />
          <span className="text-muted-foreground">{'</'}</span>
          <span className="text-foreground">script</span>
          <span className="text-muted-foreground">{'>'}</span>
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
          <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground font-semibold mb-4">HOW IT WORKS</p>
          <h2 className="font-heading text-3xl sm:text-4xl md:text-5xl text-foreground leading-[1.1] tracking-[-0.02em]">
            Three steps to
            <br className="hidden sm:block" />
            fully automated bookings.
          </h2>
        </div>

        <div className="flex justify-center gap-2 mb-12">
          {steps.map((step) => (
            <button
              key={step.id}
              onClick={() => setActiveTab(step.id)}
              className={`inline-flex items-center gap-2 text-sm font-medium px-5 py-3 rounded-full border transition-all duration-300 ${
                activeTab === step.id
                  ? "bg-foreground text-background border-foreground"
                  : "bg-transparent text-muted-foreground border-foreground/[0.08] hover:border-foreground/20"
              }`}
            >
              <step.icon className="w-4 h-4" />
              {step.label}
            </button>
          ))}
        </div>

        <div className="grid md:grid-cols-2 gap-10 items-center">
          <div>
            <div className="text-[80px] font-heading text-foreground/[0.06] leading-none mb-4">{current.num}</div>
            <h3 className="text-2xl font-heading text-foreground mb-3">{current.heading}</h3>
            <p className="text-sm text-muted-foreground leading-relaxed mb-6">{current.description}</p>
            <div className="space-y-3">
              {current.bullets.map((b) => (
                <div key={b} className="flex items-center gap-2.5">
                  <Check className="w-4 h-4 text-foreground shrink-0" />
                  <span className="text-sm text-foreground/60">{b}</span>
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
