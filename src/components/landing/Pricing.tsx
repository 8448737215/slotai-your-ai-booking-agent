import { useState } from "react";
import { useScrollFadeIn } from "@/hooks/use-scroll-fade";
import { Check, ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";

const plans = [
  {
    name: "FREE",
    price: { monthly: 0, yearly: 0 },
    desc: "Perfect for getting started",
    popular: false,
    features: ["1 AI Agent", "50 chats/month", "Website scanning", "Basic analytics", "Email support"],
    cta: "Start Free",
  },
  {
    name: "PRO",
    price: { monthly: 49, yearly: 39 },
    desc: "For growing businesses",
    popular: true,
    features: ["3 AI Agents", "Unlimited chats", "Voice AI calling", "Advanced analytics", "Priority support", "Custom branding", "API access"],
    cta: "Get Pro",
  },
  {
    name: "AGENCY",
    price: { monthly: 149, yearly: 119 },
    desc: "For agencies & enterprises",
    popular: false,
    features: ["Unlimited AI Agents", "White-label solution", "Voice AI + reminders", "Team management", "Custom integrations", "Dedicated account manager", "SLA guarantee"],
    cta: "Contact Sales",
  },
];

export default function Pricing() {
  const ref = useScrollFadeIn();
  const [yearly, setYearly] = useState(false);

  return (
    <section ref={ref} id="pricing" className="fade-in-section py-24 md:py-32 relative">
      <div className="absolute inset-0 dot-grid" />
      <div className="max-w-5xl mx-auto px-6 relative z-10">
        <div className="text-center mb-14">
          <p className="text-xs uppercase tracking-[0.2em] text-[#555] font-semibold mb-4">PRICING</p>
          <h2 className="font-heading text-3xl sm:text-4xl md:text-5xl text-white leading-[1.1] tracking-[-0.02em] mb-4">
            Flexible pricing for
            <br className="hidden sm:block" />
            <span className="text-brand">growing businesses</span>
          </h2>
          <p className="text-[#888] text-base mb-8">Start free, scale as you grow.</p>
          <div className="inline-flex items-center rounded-full p-1 bg-[#1a1a1a] border border-[rgba(255,255,255,0.06)]">
            <button onClick={() => setYearly(false)} className={`text-sm font-medium px-5 py-2 rounded-full transition-all ${!yearly ? "bg-brand text-white" : "text-[#888] hover:text-white"}`}>Monthly</button>
            <button onClick={() => setYearly(true)} className={`text-sm font-medium px-5 py-2 rounded-full transition-all ${yearly ? "bg-brand text-white" : "text-[#888] hover:text-white"}`}>Yearly — Save 20%</button>
          </div>
        </div>

        <div className="grid md:grid-cols-3 gap-4">
          {plans.map((plan) => (
            <div key={plan.name} className={`rounded-[20px] border p-7 relative lift-card ${plan.popular ? "border-[rgba(249,115,22,0.4)] bg-[#111]" : "border-[rgba(255,255,255,0.08)] bg-[#111]"}`}>
              {plan.popular && <div className="absolute -top-3 right-6 bg-brand text-white text-[11px] font-semibold px-4 py-1 rounded-full">Popular</div>}
              <p className="text-[11px] uppercase tracking-[0.15em] text-[#555] font-semibold mb-2">{plan.name}</p>
              <div className="flex items-baseline gap-1 mb-1">
                <span className="text-5xl font-heading text-white">${yearly ? plan.price.yearly : plan.price.monthly}</span>
                <span className="text-sm text-[#555]">/month</span>
              </div>
              <p className="text-sm text-[#888] mb-6">{plan.desc}</p>
              <Link to="/login" className={`w-full inline-flex items-center justify-center gap-2 font-semibold rounded-full py-3.5 text-sm transition-all ${plan.popular ? "bg-brand text-white hover:brightness-110 hover:-translate-y-[1px]" : "bg-transparent border border-[rgba(255,255,255,0.15)] text-white hover:bg-[rgba(255,255,255,0.05)]"}`}>
                {plan.cta}<ArrowRight className="w-3.5 h-3.5" />
              </Link>
              <div className="mt-6 pt-6 border-t border-[rgba(255,255,255,0.06)]">
                <p className="text-[11px] uppercase tracking-[0.1em] text-[#444] font-semibold mb-3">Features</p>
                <div className="space-y-2.5">
                  {plan.features.map((f) => (
                    <div key={f} className="flex items-center gap-2.5">
                      <Check className="w-4 h-4 text-brand shrink-0" />
                      <span className="text-sm text-[#aaa]">{f}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
