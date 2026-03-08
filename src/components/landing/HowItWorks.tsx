import { useScrollFadeIn } from "@/hooks/use-scroll-fade";
import { Globe, Sparkles, Code, ArrowRight } from "lucide-react";

const steps = [
  {
    num: "01",
    icon: Globe,
    title: "Paste your website URL",
    desc: "SlotAI crawls every page — extracts services, pricing, hours, and FAQs automatically.",
    visual: (
      <div className="mt-6 rounded-xl border border-border/60 bg-muted/30 p-4">
        <div className="flex items-center gap-2 rounded-lg border border-border bg-card px-3 py-2.5">
          <Globe className="w-3.5 h-3.5 text-muted-foreground/60" />
          <span className="text-xs text-muted-foreground font-mono">https://yourbusiness.com</span>
        </div>
        <div className="mt-3 flex items-center gap-2">
          <div className="h-1.5 flex-1 rounded-full bg-foreground/5 overflow-hidden">
            <div className="h-full w-3/4 rounded-full bg-foreground/20 animate-shimmer" />
          </div>
          <span className="text-[10px] text-muted-foreground font-medium">Scanning...</span>
        </div>
      </div>
    ),
  },
  {
    num: "02",
    icon: Sparkles,
    title: "Customize your agent",
    desc: "Set services, availability, AI personality, and brand identity in a visual editor.",
    visual: (
      <div className="mt-6 rounded-xl border border-border/60 bg-muted/30 p-4 space-y-2">
        {["Business Name", "Services", "Hours"].map((label) => (
          <div key={label} className="flex items-center gap-3">
            <span className="text-[10px] text-muted-foreground/70 w-20 shrink-0 uppercase tracking-wider">{label}</span>
            <div className="flex-1 h-6 rounded-md bg-card border border-border/50" />
          </div>
        ))}
        <div className="flex justify-end pt-1">
          <div className="text-[10px] bg-foreground text-background rounded-full px-3.5 py-1.5 font-medium">Create Agent ✨</div>
        </div>
      </div>
    ),
  },
  {
    num: "03",
    icon: Code,
    title: "Embed & go live",
    desc: "One script tag on your site. Or forward your phone number. Your AI agent is live instantly.",
    visual: (
      <div className="mt-6 rounded-xl bg-foreground text-background p-4 font-mono text-[11px] leading-relaxed">
        <span className="text-background/40">&lt;</span>
        <span className="text-green">script</span>
        <span className="text-background/40"> src=</span>
        <span className="text-blue">"slotai.in/widget.js"</span>
        <span className="text-background/40">&gt;&lt;/</span>
        <span className="text-green">script</span>
        <span className="text-background/40">&gt;</span>
        <div className="mt-2 text-background/20">{"// That's it. You're live. 🎉"}</div>
      </div>
    ),
  },
];

export default function HowItWorks() {
  const ref = useScrollFadeIn();

  return (
    <section ref={ref} id="how-it-works" className="fade-in-section py-24 md:py-32 bg-muted/30 relative">
      <div className="absolute inset-0 dot-grid opacity-20 pointer-events-none" />

      <div className="max-w-5xl mx-auto px-6 relative">
        <div className="text-center mb-16">
          <p className="text-[11px] uppercase tracking-[0.15em] text-muted-foreground/60 mb-4 font-medium">How it works</p>
          <h2 className="font-heading text-3xl sm:text-4xl md:text-5xl mb-4">
            Live in 3 simple <span className="italic">steps.</span>
          </h2>
        </div>

        <div className="grid md:grid-cols-3 gap-4">
          {steps.map((step, i) => (
            <div key={step.num} className="relative group">
              <div className="rounded-2xl border border-border/60 bg-card p-6 h-full lift-card">
                <div className="flex items-center gap-3 mb-4">
                  <span className="text-3xl font-heading text-foreground/8">{step.num}</span>
                  <div className="w-9 h-9 rounded-xl bg-foreground text-background flex items-center justify-center">
                    <step.icon className="w-4 h-4" />
                  </div>
                </div>
                <h3 className="text-base font-semibold mb-2">{step.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{step.desc}</p>
                {step.visual}
              </div>
              {/* Connector arrow */}
              {i < steps.length - 1 && (
                <div className="hidden md:flex absolute -right-2.5 top-1/2 -translate-y-1/2 z-10">
                  <div className="w-5 h-5 rounded-full bg-muted border border-border flex items-center justify-center">
                    <ArrowRight className="w-2.5 h-2.5 text-muted-foreground/40" />
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>

        <div className="text-center mt-14">
          <a
            href="/login"
            className="group inline-flex items-center gap-2 font-medium bg-foreground text-background rounded-full px-7 py-3.5 text-sm hover:shadow-[0_8px_30px_hsl(var(--foreground)/0.15)] transition-all duration-300"
          >
            Start for Free <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
          </a>
        </div>
      </div>
    </section>
  );
}
