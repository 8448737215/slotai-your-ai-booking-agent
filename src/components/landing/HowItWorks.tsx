import { useScrollFadeIn } from "@/hooks/use-scroll-fade";

const steps = [
  {
    num: "01",
    icon: "🔗",
    title: "Paste Your URL",
    desc: "Enter your website URL. SlotAI crawls every page, service, and FAQ in seconds.",
  },
  {
    num: "02",
    icon: "🤖",
    title: "AI Builds the Agent",
    desc: "Your custom AI agent is generated with personality, tone, and knowledge from your site.",
  },
  {
    num: "03",
    icon: "🚀",
    title: "Embed & Go Live",
    desc: "Copy one line of code. Paste on your website. Your AI agent is live instantly.",
  },
];

export default function HowItWorks() {
  const ref = useScrollFadeIn();

  return (
    <section ref={ref} id="how-it-works" className="fade-in-section py-20 md:py-28 landing-bg">
      <div className="max-w-5xl mx-auto px-6">
        <div className="text-center mb-16">
          <h2 className="landing-heading font-bold text-3xl sm:text-4xl md:text-5xl mb-4 text-[#e2e8f0]">
            Live in <span className="gradient-text">3 steps</span>
          </h2>
          <p className="text-[#4a5568] text-lg">
            No developers. No complex setup. Just paste and go.
          </p>
        </div>

        <div className="relative">
          {/* Dashed connecting line */}
          <div className="hidden md:block absolute top-20 left-[16.5%] right-[16.5%] border-t-2 border-dashed border-[#6ee7b7]/20" />

          <div className="grid md:grid-cols-3 gap-8">
            {steps.map((step) => (
              <div key={step.num} className="relative text-center">
                {/* Giant faded number */}
                <span className="absolute -top-6 left-1/2 -translate-x-1/2 text-[120px] font-extrabold landing-heading text-white/[0.03] leading-none select-none pointer-events-none">
                  {step.num}
                </span>
                <div className="relative z-10 pt-8 flex flex-col items-center">
                  <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#6ee7b7]/10 to-[#818cf8]/10 border border-[#1e1e2e] flex items-center justify-center mb-6 text-2xl">
                    {step.icon}
                  </div>
                  <h3 className="text-lg font-semibold text-[#e2e8f0] mb-2">{step.title}</h3>
                  <p className="text-sm text-[#4a5568] max-w-[260px]">{step.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Setup time pill */}
        <div className="text-center mt-14">
          <span className="landing-mono text-xs text-[#6ee7b7] bg-[#6ee7b7]/5 border border-[#6ee7b7]/10 rounded-full px-4 py-2">
            ⚡ Average setup time: 4 minutes 32 seconds
          </span>
        </div>
      </div>
    </section>
  );
}
