import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useScrollFadeIn } from "@/hooks/use-scroll-fade";
import { Check } from "lucide-react";

const plans = [
  {
    name: "Starter",
    price: "Free",
    desc: "Perfect to explore",
    features: ["1 chatbot", "100 chats/mo", "50 bookings", "Basic dashboard", "Community support"],
    cta: "Get Started",
    variant: "default" as const,
  },
  {
    name: "Growth",
    price: "₹999",
    desc: "For growing businesses",
    badge: "Most Popular",
    features: [
      "3 chatbots",
      "Unlimited chats",
      "Unlimited bookings",
      "Voice agent",
      "Full analytics",
      "Remove branding",
      "Priority support",
    ],
    cta: "Start Free Trial",
    variant: "featured" as const,
  },
  {
    name: "Scale",
    price: "₹2,499",
    desc: "For agencies & teams",
    features: [
      "10 chatbots",
      "Unlimited everything",
      "Voice agent",
      "White-label",
      "Custom integrations",
      "Dedicated manager",
      "API access",
    ],
    cta: "Contact Sales",
    variant: "default" as const,
  },
];

export default function Pricing() {
  const ref = useScrollFadeIn();
  const navigate = useNavigate();

  return (
    <section ref={ref} id="pricing" className="fade-in-section py-20 md:py-28 landing-bg">
      <div className="max-w-5xl mx-auto px-6">
        <div className="text-center mb-14">
          <h2 className="landing-heading font-bold text-3xl sm:text-4xl md:text-5xl mb-4 text-[#e2e8f0]">
            Simple <span className="gradient-text">pricing</span>
          </h2>
          <p className="text-[#4a5568] text-lg">
            Start free. Upgrade when you're ready.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {plans.map((plan) => (
            <div
              key={plan.name}
              className={`relative rounded-2xl p-7 transition-all duration-300 ${plan.variant === "featured"
                  ? "glass-card border-[#6ee7b7]/20 scale-[1.03] animate-glow-pulse"
                  : "glass-card"
                }`}
            >
              {plan.badge && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                  <span className="landing-mono text-[10px] font-semibold bg-gradient-to-r from-[#6ee7b7] to-[#818cf8] text-[#0a0a0f] rounded-full px-3 py-1">
                    {plan.badge}
                  </span>
                </div>
              )}
              <h3 className="text-lg font-semibold text-[#e2e8f0] mb-1">{plan.name}</h3>
              <p className="text-sm text-[#4a5568] mb-4">{plan.desc}</p>
              <div className="mb-6">
                <span className="text-4xl font-extrabold landing-heading text-[#e2e8f0]">{plan.price}</span>
                {plan.price !== "Free" && <span className="text-sm text-[#4a5568]">/mo</span>}
              </div>
              <ul className="space-y-3 mb-8">
                {plan.features.map((f) => (
                  <li key={f} className="flex items-center gap-2.5 text-sm text-[#e2e8f0]/80">
                    <Check className="w-4 h-4 text-[#6ee7b7] shrink-0" />
                    {f}
                  </li>
                ))}
              </ul>
              <button
                type="button"
                onClick={() => navigate("/login")}
                className={`w-full rounded-full py-3 text-sm font-semibold transition-all hover:scale-[1.02] ${plan.variant === "featured"
                    ? "bg-[#6ee7b7] text-[#0a0a0f] hover:shadow-lg hover:shadow-[#6ee7b7]/20"
                    : "border border-[#1e1e2e] text-[#e2e8f0] hover:border-[#6ee7b7]/30 hover:bg-[#6ee7b7]/5"
                  }`}
              >
                {plan.cta}
              </button>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
