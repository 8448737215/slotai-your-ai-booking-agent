import { useState } from "react";
import { useScrollFadeIn } from "@/hooks/use-scroll-fade";
import { Plus, Minus } from "lucide-react";

const faqs = [
  {
    q: "Do I need a developer to set this up?",
    a: "Not at all. Just enter your website URL, customize your agent, and paste a single script tag on your site. The whole process takes under 5 minutes.",
  },
  {
    q: "How does the AI learn about my business?",
    a: "SlotAI automatically crawls your website and all subdomains. It reads your services, pricing, hours, location, and FAQs — then uses that to answer customer questions accurately.",
  },
  {
    q: "What websites is this compatible with?",
    a: "Any website! WordPress, Shopify, Wix, Squarespace, custom HTML — if you can paste a script tag, you can use SlotAI.",
  },
  {
    q: "How does the booking flow work?",
    a: "The AI naturally asks for service, date, time, name, and contact details through conversation. Once all details are collected, the booking is confirmed instantly and stored in your dashboard.",
  },
  {
    q: "Can I customize how the AI responds?",
    a: "Yes! You can edit the system prompt, set the tone, personality, and specific responses. The AI adapts its personality to your brand automatically.",
  },
  {
    q: "Is my customer data safe?",
    a: "Absolutely. We use bank-level encryption, never share data with third parties, and are fully GDPR compliant. Your data is yours.",
  },
  {
    q: "Can I cancel anytime?",
    a: "Yes, no contracts. Cancel anytime from your dashboard. Your free plan stays active forever even if you downgrade.",
  },
];

export default function FAQ() {
  const ref = useScrollFadeIn();
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  return (
    <section ref={ref} className="fade-in-section py-20 md:py-28 landing-bg">
      <div className="max-w-3xl mx-auto px-6">
        <div className="text-center mb-14">
          <h2 className="landing-heading font-bold text-3xl sm:text-4xl md:text-5xl mb-3 text-[#e2e8f0]">
            Questions?
            <br />
            <span className="gradient-text">We're Glad You Asked.</span>
          </h2>
        </div>

        <div className="space-y-3">
          {faqs.map((faq, i) => (
            <div
              key={i}
              className={`glass-card transition-all duration-300 ${openIndex === i ? "border-[#6ee7b7]/20" : ""
                }`}
            >
              <button
                onClick={() => setOpenIndex(openIndex === i ? null : i)}
                className="w-full flex items-center justify-between p-5 text-left"
              >
                <span className="text-sm font-medium text-[#e2e8f0] pr-4">{faq.q}</span>
                <div className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 transition-all ${openIndex === i
                    ? "bg-gradient-to-r from-[#6ee7b7] to-[#818cf8] text-[#0a0a0f]"
                    : "bg-white/5 text-[#4a5568]"
                  }`}>
                  {openIndex === i ? (
                    <Minus className="w-3.5 h-3.5" />
                  ) : (
                    <Plus className="w-3.5 h-3.5" />
                  )}
                </div>
              </button>
              <div
                className={`overflow-hidden transition-all duration-300 ${openIndex === i ? "max-h-40 pb-5 px-5" : "max-h-0"
                  }`}
              >
                <p className="text-sm text-[#4a5568] leading-relaxed">{faq.a}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
