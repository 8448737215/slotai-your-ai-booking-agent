import { useScrollFadeIn } from "@/hooks/use-scroll-fade";
import { Globe, Sparkles, Code, ArrowRight } from "lucide-react";

const steps = [
  {
    num: "01",
    icon: Globe,
    title: "Paste your website URL",
    desc: "SlotAI crawls every page — extracts services, pricing, hours, and FAQs automatically.",
    visual: (
      <div className="mt-5 rounded-2xl border border-border/40 bg-muted/20 p-4">
        <div className="flex items-center gap-2 rounded-xl border border-border/50 bg-card px-4 py-3">
          <Globe className="w-4 h-4 text-muted-foreground/40" />
          <span className="text-xs text-muted-foreground font-mono">https://yourbusiness.com</span>
        </div>
        <div className="mt-3 flex items-center gap-3">
          <div className="h-2 flex-1 rounded-full bg-muted overflow-hidden">
            <div className="h-full w-3/4 rounded-full bg-foreground/15 animate-shimmer" />
          </div>
          <span className="text-[10px] text-muted-foreground/60 font-medium whitespace-nowrap">Scanning...</span>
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
      <div className="mt-5 rounded-2xl border border-border/40 bg-muted/20 p-4 space-y-2.5">
        {["Business Name", "Services", "Hours"].map((label) => (
          <div key={label} className="flex items-center gap-3">
            <span className="text-[10px] text-muted-foreground/50 w-20 shrink-0 uppercase tracking-wider">{label}</span>
            <div className="flex-1 h-7 rounded-xl bg-card border border-border/40" />
          </div>
        ))}
        <div className="flex justify-end pt-2">
          <div className="text-[10px] bg-foreground text-background rounded-xl px-4 py-2 font-medium">Create Agent ✨</div>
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
      <div className="mt-5 rounded-2xl bg-foreground text-background p-5 font-mono text-[11px] leading-relaxed">
        <span className="text-background/30">&lt;</span>
        <span className="text-green">script</span>
        <span className="text-background/30"> src=</span>
        <span className="text-blue">"slotai.in/widget.js"</span>
        <span className="text-background/30">&gt;&lt;/</span>
        <span className="text-green">script</span>
        <span className="text-background/30">&gt;</span>
        <div className="mt-2 text-background/20">{"// That's it. You're live. 🎉"}</div>
      </div>
    ),
  },
];

export default function HowItWorks() {
  const ref = useScrollFadeIn();

  return (
    <section ref={ref} id="how-it-works" className="fade-in-section py-24 md:py-32">
      <div className="max-w-5xl mx-auto px-6">
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 rounded-full px-4 py-1.5 mb-6 bg-card border border-border/60 text-xs text-muted-foreground font-medium">
            How it works
          </div>
          <h2 className="font-heading text-3xl sm:text-4xl md:text-5xl mb-4">
            Live in 3 simple <span className="italic">steps.</span>
          </h2>
        </div>

        <div className="grid md:grid-cols-3 gap-5">
          {steps.map((step, i) => (
            <div key={step.num} className="relative group">
              <div className="rounded-3xl border border-border/50 bg-card p-7 h-full hover:shadow-[0_12px_40px_-8px_hsl(var(--foreground)/0.06)] hover:border-border transition-all duration-500">
                <div className="flex items-center gap-3 mb-4">
                  <span className="text-4xl font-heading text-foreground/[0.06]">{step.num}</span>
                  <div className="w-10 h-10 rounded-2xl bg-foreground text-background flex items-center justify-center">
                    <step.icon className="w-4.5 h-4.5" />
                  </div>
                </div>
                <h3 className="text-base font-semibold mb-2">{step.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{step.desc}</p>
                {step.visual}
              </div>
            </div>
          ))}
        </div>

        <div className="text-center mt-14">
          <a
            href="/login"
            className="group inline-flex items-center gap-2 font-medium bg-foreground text-background rounded-2xl px-8 py-4 text-sm shadow-[0_8px_30px_hsl(var(--foreground)/0.12)] hover:shadow-[0_12px_40px_hsl(var(--foreground)/0.2)] transition-all duration-300"
          >
            Start for Free <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
          </a>
        </div>
      </div>
    </section>
  );
}
