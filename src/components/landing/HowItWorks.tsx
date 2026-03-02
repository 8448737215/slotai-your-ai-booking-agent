import { useScrollFadeIn } from "@/hooks/use-scroll-fade";
import { Globe, Sparkles, Code } from "lucide-react";

const steps = [
  {
    num: "01",
    icon: Globe,
    title: "Train Your Agent",
    desc: "Enter your website URL. SlotAI crawls every page and subdomain, then builds your agent.",
  },
  {
    num: "02",
    icon: Sparkles,
    title: "Customize & Test It",
    desc: "Set your services, availability, and tweak the AI's personality and responses.",
  },
  {
    num: "03",
    icon: Code,
    title: "Embed or Forward",
    desc: "Paste one script tag on your site. Or forward your phone number. Done.",
  },
];

export default function HowItWorks() {
  const ref = useScrollFadeIn();

  return (
    <section ref={ref} id="how-it-works" className="fade-in-section py-20 md:py-28 bg-muted">
      <div className="max-w-5xl mx-auto px-6">
        <div className="text-center mb-16">
          <h2 className="font-heading text-3xl sm:text-4xl md:text-5xl mb-4">
            Up and running in three steps.
          </h2>
          <p className="text-muted-foreground text-lg">
            No developers. No complex setup. Just paste and go.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8 relative">
          {/* Connecting line */}
          <div className="hidden md:block absolute top-16 left-[16.5%] right-[16.5%] h-px border-t border-dashed border-border" />

          {steps.map((step) => (
            <div key={step.num} className="relative text-center">
              <span className="text-[80px] font-heading text-border leading-none select-none absolute -top-6 left-1/2 -translate-x-1/2 pointer-events-none">
                {step.num}
              </span>
              <div className="relative z-10 flex flex-col items-center pt-8">
                <div className="w-12 h-12 rounded-xl bg-primary text-primary-foreground flex items-center justify-center mb-5">
                  <step.icon className="w-5 h-5" />
                </div>
                <h3 className="text-lg font-semibold mb-2">{step.title}</h3>
                <p className="text-sm text-muted-foreground max-w-[260px]">{step.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
