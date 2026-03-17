import { useState } from "react";
import { useScrollFadeIn } from "@/hooks/use-scroll-fade";
import { Plus, Minus } from "lucide-react";

const faqs = [
  { q: "Do I need a developer to set this up?", a: "Not at all. Just enter your website URL, customize your agent, and paste a single script tag on your site. The whole process takes under 5 minutes." },
  { q: "How does the AI learn about my business?", a: "SlotAI automatically crawls your website and all subdomains. It reads your services, pricing, hours, location, and FAQs — then uses that to answer customer questions accurately." },
  { q: "What websites is this compatible with?", a: "Any website! WordPress, Shopify, Wix, Squarespace, custom HTML — if you can paste a script tag, you can use SlotAI." },
  { q: "How does the voice agent work?", a: "Simply forward your business phone number to SlotAI. When customers call, our AI picks up, answers questions, and books appointments — handling unlimited concurrent calls." },
  { q: "Can I customize how the AI responds?", a: "Yes! You can set the tone, personality, and specific responses. You can also add custom instructions and override answers for specific questions." },
  { q: "What happens when the AI can't answer?", a: "The AI gracefully lets the customer know and offers to connect them with a human. You get notified immediately so you can follow up." },
  { q: "Is my customer data safe?", a: "Absolutely. We use bank-level encryption, never share data with third parties, and are fully GDPR compliant. Your data is yours." },
  { q: "Can I cancel anytime?", a: "Yes, no contracts. Cancel anytime from your dashboard. Your free plan stays active forever even if you downgrade." },
];

export default function FAQ() {
  const ref = useScrollFadeIn();
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  return (
    <section ref={ref} className="fade-in-section py-24 md:py-32 bg-white">
      <div className="max-w-3xl mx-auto px-6">
        <div className="text-center mb-16">
          <h2 className="font-heading font-black text-4xl sm:text-5xl md:text-[4rem] text-black tracking-tighter mb-6 leading-tight">
            Questions?
            <br />
            <span className="text-neutral-400">We've got answers.</span>
          </h2>
        </div>

        <div className="space-y-4">
          {faqs.map((faq, i) => (
            <div
              key={i}
              className={`rounded-2xl border-2 transition-all duration-300 overflow-hidden ${
                openIndex === i ? "border-black bg-neutral-50" : "border-neutral-100 bg-white hover:border-neutral-300"
              }`}
            >
              <button
                onClick={() => setOpenIndex(openIndex === i ? null : i)}
                className="w-full flex items-center justify-between px-6 py-5 text-left group"
              >
                <span className="text-lg font-bold text-black pr-4 tracking-tight">{faq.q}</span>
                <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 transition-colors ${openIndex === i ? "bg-black text-white" : "bg-neutral-100 text-black group-hover:bg-neutral-200"}`}>
                  {openIndex === i ? (
                    <Minus className="w-5 h-5" />
                  ) : (
                    <Plus className="w-5 h-5" />
                  )}
                </div>
              </button>
              <div className={`transition-all duration-300 ease-in-out ${openIndex === i ? "max-h-60 opacity-100 pb-6 px-6" : "max-h-0 opacity-0 px-6 overflow-hidden"}`}>
                <p className="text-base text-neutral-600 font-medium leading-relaxed">{faq.a}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
