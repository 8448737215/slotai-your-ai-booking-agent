import { useScrollFadeIn } from "@/hooks/use-scroll-fade";
import { Globe, Sparkles, Code, ArrowRight } from "lucide-react";

const steps = [
  {
    num: "01",
    icon: Globe,
    title: "Paste your website URL",
    desc: "SlotAI crawls every page and subdomain, extracts your services, pricing, hours, and FAQs automatically.",
    visual: (
      <div className="mt-6 rounded-2xl border-2 border-neutral-100 bg-white p-5 shadow-sm">
        <div className="flex items-center gap-3 rounded-xl border border-neutral-100 bg-neutral-50 px-4 py-3">
          <Globe className="w-5 h-5 text-neutral-400" />
          <span className="text-sm text-neutral-500 font-mono font-bold tracking-tight">https://yourbusiness.com</span>
        </div>
        <div className="mt-4 flex items-center gap-3">
          <div className="h-2 flex-1 rounded-full bg-neutral-100 overflow-hidden">
            <div className="h-full w-3/4 rounded-full bg-black animate-pulse" />
          </div>
          <span className="text-xs text-black font-bold uppercase tracking-widest">Scanning</span>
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
      <div className="mt-6 rounded-2xl border-2 border-neutral-100 bg-white p-5 space-y-3 shadow-sm">
        {["Business Name", "Services", "Hours"].map((label) => (
          <div key={label} className="flex items-center gap-4">
            <span className="text-xs font-bold text-neutral-400 w-24 shrink-0 uppercase tracking-wider">{label}</span>
            <div className="flex-1 h-8 rounded-lg bg-neutral-50 border border-neutral-100" />
          </div>
        ))}
        <div className="flex justify-end pt-2">
          <div className="text-xs font-bold bg-black text-white rounded-lg px-4 py-2 shadow-md">Create Agent ✨</div>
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
      <div className="mt-6 rounded-2xl border-2 border-black bg-black text-white p-5 font-mono text-sm leading-relaxed shadow-xl">
        <span className="text-neutral-500">&lt;</span>
        <span className="text-white">script</span>
        <span className="text-neutral-500"> src=</span>
        <span className="text-neutral-300">"slotai.in/widget.js"</span>
        <span className="text-neutral-500">&gt;&lt;/</span>
        <span className="text-white">script</span>
        <span className="text-neutral-500">&gt;</span>
        <div className="mt-3 text-neutral-400 text-xs">{"// That's it. You're done. 🎉"}</div>
      </div>
    ),
  },
];

export default function HowItWorks() {
  const ref = useScrollFadeIn();

  return (
    <section ref={ref} id="how-it-works" className="fade-in-section py-24 md:py-32 bg-neutral-50 border-t border-neutral-100">
      <div className="max-w-[1200px] mx-auto px-6">
        <div className="text-center mb-20">
          <h2 className="font-heading font-black text-4xl sm:text-5xl md:text-[4rem] text-black tracking-tighter mb-6 leading-tight">
            Get started with our simple
            <br className="hidden sm:block" />
            <span className="text-neutral-400">3 step process</span>
          </h2>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {steps.map((step) => (
            <div key={step.num} className="relative group cursor-default">
              <div className="rounded-[2rem] border-2 border-neutral-100 bg-white p-8 h-full hover:border-black transition-colors duration-300 shadow-sm">
                <div className="flex items-center justify-between mb-8">
                  <div className="w-12 h-12 rounded-2xl bg-neutral-100 text-black flex items-center justify-center group-hover:bg-black group-hover:text-white transition-colors">
                    <step.icon className="w-6 h-6" />
                  </div>
                  <span className="text-4xl font-heading font-black text-neutral-100 group-hover:text-neutral-200 transition-colors">{step.num}</span>
                </div>
                <h3 className="text-2xl font-bold tracking-tight mb-3 text-black">{step.title}</h3>
                <p className="text-neutral-500 font-medium leading-relaxed">{step.desc}</p>
                {step.visual}
              </div>
            </div>
          ))}
        </div>

        <div className="text-center mt-16">
          <a
            href="/login"
            className="inline-flex items-center gap-2 font-bold bg-black text-white rounded-full px-8 py-4 text-lg hover:scale-105 transition-transform shadow-xl shadow-black/10"
          >
            Start Building Free <ArrowRight className="w-5 h-5" />
          </a>
        </div>
      </div>
    </section>
  );
}
