import { useState } from "react";
import { useScrollFadeIn } from "@/hooks/use-scroll-fade";
import { Plus, Minus, HelpCircle } from "lucide-react";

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
    q: "How does the voice agent work?",
    a: "Simply forward your business phone number to SlotAI. When customers call, our AI picks up, answers questions, and books appointments — handling unlimited concurrent calls.",
  },
  {
    q: "Can I customize how the AI responds?",
    a: "Yes! You can edit the system prompt, set the tone, personality, and specific responses. You can also add custom instructions and override answers for specific questions.",
  },
  {
    q: "What happens when the AI can't answer?",
    a: "The AI gracefully lets the customer know and offers to connect them with a human. You get notified immediately so you can follow up.",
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
    <section ref={ref} className="fade-in-section py-20 md:py-28 bg-white">
      <div className="max-w-3xl mx-auto px-6">
        <div className="text-center mb-14">
          <div className="inline-flex items-center gap-2 bg-violet-50 text-violet-600 rounded-full px-4 py-1.5 text-sm font-medium mb-6">
            <HelpCircle className="w-4 h-4" /> FAQ
          </div>
          <h2 className="font-heading text-3xl sm:text-4xl md:text-5xl mb-3">
            Questions?
            <br />
            <span className="bg-gradient-to-r from-orange-500 to-rose-500 bg-clip-text text-transparent">We're Glad You Asked.</span>
          </h2>
        </div>

        <div className="space-y-3">
          {faqs.map((faq, i) => (
            <div
              key={i}
              className={`rounded-2xl border transition-all duration-300 ${openIndex === i ? "border-orange-200 bg-orange-50/30 shadow-sm" : "border-gray-100 bg-white hover:border-gray-200"
                }`}
            >
              <button
                onClick={() => setOpenIndex(openIndex === i ? null : i)}
                className="w-full flex items-center justify-between p-5 text-left"
              >
                <span className="text-sm font-medium pr-4">{faq.q}</span>
                <div className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 transition-colors ${openIndex === i ? "bg-orange-500 text-white" : "bg-gray-100 text-gray-400"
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
                <p className="text-sm text-gray-500 leading-relaxed">{faq.a}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
