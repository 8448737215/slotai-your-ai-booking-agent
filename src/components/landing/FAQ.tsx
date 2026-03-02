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
    q: "How does the voice agent work?",
    a: "Simply forward your business phone number to SlotAI. When customers call, our AI picks up, answers questions, and books appointments — handling unlimited concurrent calls.",
  },
  {
    q: "Can I customize how the AI responds?",
    a: "Yes! You can set the tone, personality, and specific responses. You can also add custom instructions and override answers for specific questions.",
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
    <section ref={ref} className="fade-in-section py-20 md:py-28">
      <div className="max-w-3xl mx-auto px-6">
        <h2 className="font-heading text-3xl sm:text-4xl md:text-5xl text-center mb-14">
          Common questions.
        </h2>

        <div className="divide-y divide-border">
          {faqs.map((faq, i) => (
            <div key={i}>
              <button
                onClick={() => setOpenIndex(openIndex === i ? null : i)}
                className="w-full flex items-center justify-between py-5 text-left"
              >
                <span className="text-sm font-medium pr-4">{faq.q}</span>
                {openIndex === i ? (
                  <Minus className="w-4 h-4 shrink-0 text-muted-foreground" />
                ) : (
                  <Plus className="w-4 h-4 shrink-0 text-muted-foreground" />
                )}
              </button>
              <div
                className={`overflow-hidden transition-all duration-300 ${
                  openIndex === i ? "max-h-40 pb-5" : "max-h-0"
                }`}
              >
                <p className="text-sm text-muted-foreground leading-relaxed">{faq.a}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
