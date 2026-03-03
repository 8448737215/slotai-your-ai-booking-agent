import { useScrollFadeIn } from "@/hooks/use-scroll-fade";
import { Globe, Sparkles, Code, ArrowRight } from "lucide-react";

const steps = [
  {
    num: "01",
    icon: Globe,
    title: "Paste your website URL",
    desc: "SlotAI crawls every page and subdomain, extracts your services, pricing, hours, and FAQs automatically.",
    visual: (
      <div className="mt-4 rounded-xl border border-border bg-muted/50 p-4">
        <div className="flex items-center gap-2 rounded-lg border border-border bg-card px-3 py-2">
          <Globe className="w-4 h-4 text-muted-foreground" />
          <span className="text-sm text-muted-foreground font-mono">https://yourbusiness.com</span>
        </div>
        <div className="mt-3 flex items-center gap-2">
          <div className="h-1.5 flex-1 rounded-full bg-green/20 overflow-hidden">
            <div className="h-full w-3/4 rounded-full bg-green animate-shimmer" />
          </div>
          <span className="text-xs text-green font-medium">Scanning...</span>
        </div>
      </div>
    ),
  },
  {
    num: "02",
    icon: Sparkles,
    title: "Review & customize",
    desc: "Preview extracted info, set your services, availability, and tweak AI personality and responses.",
    visual: (
      <div className="mt-4 rounded-xl border border-border bg-muted/50 p-4 space-y-2">
        {["Business Name", "Services", "Hours"].map((label) => (
          <div key={label} className="flex items-center gap-3">
            <span className="text-xs text-muted-foreground w-24 shrink-0">{label}</span>
            <div className="flex-1 h-6 rounded bg-card border border-border" />
          </div>
        ))}
        <div className="flex justify-end pt-1">
          <div className="text-xs bg-primary text-primary-foreground rounded-full px-3 py-1">Create Agent ✨</div>
        </div>
      </div>
    ),
  },
  {
    num: "03",
    icon: Code,
    title: "Embed & go live",
    desc: "Paste one script tag on your site. Or forward your phone number. Your AI agent is live instantly.",
    visual: (
      <div className="mt-4 rounded-xl border border-border bg-surface-dark text-surface-dark-foreground p-4 font-mono text-xs leading-relaxed">
        <span className="text-muted-foreground">&lt;</span>
        <span className="text-green">script</span>
        <span className="text-muted-foreground"> src=</span>
        <span className="text-blue">"slotai.in/widget.js"</span>
        <span className="text-muted-foreground">&gt;&lt;/</span>
        <span className="text-green">script</span>
        <span className="text-muted-foreground">&gt;</span>
        <div className="mt-2 text-green/70">{"// That's it. You're done. 🎉"}</div>
      </div>
    ),
  },
];

export default function HowItWorks() {
  const ref = useScrollFadeIn();

  return (
    <section ref={ref} id="how-it-works" className="fade-in-section py-20 md:py-28 bg-muted">
      <div className="max-w-6xl mx-auto px-6">
        <div className="text-center mb-16">
          <p className="text-sm uppercase tracking-widest text-muted-foreground mb-3 font-medium">How it works</p>
          <h2 className="font-heading text-3xl sm:text-4xl md:text-5xl mb-4">
            Get started with our simple
            <br className="hidden sm:block" />
            <span className="italic">3 step process</span>
          </h2>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {steps.map((step, i) => (
            <div key={step.num} className="relative group">
              <div className="rounded-2xl border border-border bg-card p-6 h-full hover:-translate-y-1 transition-transform duration-300">
                <div className="flex items-center gap-3 mb-4">
                  <span className="text-3xl font-heading text-muted-foreground/30">{step.num}</span>
                  <div className="w-10 h-10 rounded-xl bg-primary text-primary-foreground flex items-center justify-center">
                    <step.icon className="w-5 h-5" />
                  </div>
                </div>
                <h3 className="text-lg font-semibold mb-2">{step.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{step.desc}</p>
                {step.visual}
              </div>
              {/* Arrow between cards */}
              {i < steps.length - 1 && (
                <div className="hidden md:flex absolute -right-3 top-1/2 -translate-y-1/2 z-10">
                  <div className="w-6 h-6 rounded-full bg-border flex items-center justify-center">
                    <ArrowRight className="w-3 h-3 text-muted-foreground" />
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>

        <div className="text-center mt-12">
          <a
            href="/login"
            className="inline-flex items-center gap-2 font-medium bg-primary text-primary-foreground rounded-full px-7 py-3 text-base hover:scale-[1.02] transition-transform"
          >
            Start for Free <ArrowRight className="w-4 h-4" />
          </a>
        </div>
      </div>
    </section>
  );
}
