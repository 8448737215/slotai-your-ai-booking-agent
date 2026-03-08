import { useState } from "react";
import { useScrollFadeIn } from "@/hooks/use-scroll-fade";
import { ChevronDown } from "lucide-react";

const faqs = [
  { q: "How long does setup take?", a: "About 5 minutes. Enter your URL, our AI scans your site, and your agent is ready. No coding needed." },
  { q: "Does it work with my website builder?", a: "Yes. SlotAI works with WordPress, Shopify, Squarespace, Wix, Webflow, and any custom website. Just paste a 2-line embed code." },
  { q: "How does voice AI calling work?", a: "Forward your business phone to our AI number. It answers calls in natural voice, handles FAQs, and books appointments automatically." },
  { q: "Can I customize the AI's personality?", a: "Absolutely. Set the tone, language, and behavior. The AI adapts to your brand voice — professional, friendly, or casual." },
  { q: "Is my data secure?", a: "100%. All data is encrypted, GDPR compliant, and never shared. Your customer conversations stay private." },
  { q: "What happens if the AI can't answer?", a: "It gracefully hands off to your team via email or chat notification. No customer is ever left hanging." },
];

export default function FAQ() {
  const ref = useScrollFadeIn();
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  return (
    <section ref={ref} className="fade-in-section py-24 md:py-32 bg-[#0a0a0a]">
      <div className="max-w-3xl mx-auto px-6">
        <div className="text-center mb-14">
          <p className="text-xs uppercase tracking-[0.2em] text-[#555] font-semibold mb-4">FAQ</p>
          <h2 className="font-heading text-3xl sm:text-4xl md:text-5xl text-white leading-[1.1] tracking-[-0.02em]">
            Got questions?
            <br />
            <span className="text-brand">We've got answers.</span>
          </h2>
        </div>

        <div className="space-y-2">
          {faqs.map((faq, i) => (
            <div key={i} className="rounded-[16px] border border-[rgba(255,255,255,0.07)] bg-[#111] overflow-hidden">
              <button onClick={() => setOpenIndex(openIndex === i ? null : i)} className="w-full flex items-center justify-between px-6 py-5 text-left">
                <span className="text-sm font-semibold text-white pr-4">{faq.q}</span>
                <ChevronDown className={`w-4 h-4 text-[#555] shrink-0 transition-transform duration-300 ${openIndex === i ? "rotate-180" : ""}`} />
              </button>
              {openIndex === i && (
                <div className="px-6 pb-5">
                  <p className="text-sm text-[#888] leading-relaxed">{faq.a}</p>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
