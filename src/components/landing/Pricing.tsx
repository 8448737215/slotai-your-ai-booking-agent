import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useScrollFadeIn } from "@/hooks/use-scroll-fade";
import { Check, Sparkles } from "lucide-react";

const plans = [
  {
    name: "Free",
    monthly: 0,
    yearly: 0,
    desc: "Perfect to get started",
    features: ["1 chatbot", "100 chats/mo", "50 bookings", "Basic dashboard", "Community support"],
    cta: "Get Started",
    variant: "default" as const,
  },
  {
    name: "Pro",
    monthly: 1499,
    yearly: 1249,
    desc: "For growing businesses",
    badge: "Most Popular",
    features: [
      "2 chatbots",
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
    name: "Agency",
    monthly: 4999,
    yearly: 4166,
    desc: "For agencies & enterprises",
    features: [
      "10 chatbots",
      "Unlimited everything",
      "Voice agent",
      "White-label",
      "Priority support",
      "Custom integrations",
      "Dedicated manager",
    ],
    cta: "Contact Sales",
    variant: "default" as const,
  },
];

export default function Pricing() {
  const ref = useScrollFadeIn();
  const [yearly, setYearly] = useState(false);
  const navigate = useNavigate();

  return (
    <section ref={ref} id="pricing" className="fade-in-section py-20 md:py-28 bg-gradient-to-b from-gray-50 to-white">
      <div className="max-w-5xl mx-auto px-6">
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 bg-green-50 text-green-600 rounded-full px-4 py-1.5 text-sm font-medium mb-6">
            💰 Pricing
          </div>
          <h2 className="font-heading text-3xl sm:text-4xl md:text-5xl mb-4">
            Simple pricing.{" "}
            <span className="bg-gradient-to-r from-orange-500 to-rose-500 bg-clip-text text-transparent">Serious results.</span>
          </h2>
          {/* Toggle */}
          <div className="inline-flex items-center gap-3 text-sm mt-4 bg-white rounded-full border border-gray-200 p-1">
            <button
              onClick={() => setYearly(false)}
              className={`rounded-full px-4 py-1.5 transition-all ${!yearly ? "bg-gray-900 text-white font-medium" : "text-gray-500"}`}
            >
              Monthly
            </button>
            <button
              onClick={() => setYearly(true)}
              className={`rounded-full px-4 py-1.5 transition-all ${yearly ? "bg-gray-900 text-white font-medium" : "text-gray-500"}`}
            >
              Yearly <span className="text-green-500 text-xs font-semibold ml-1">-17%</span>
            </button>
          </div>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {plans.map((plan) => (
            <div
              key={plan.name}
              className={`rounded-2xl p-7 transition-all duration-300 relative ${plan.variant === "featured"
                  ? "bg-gradient-to-br from-orange-500 to-rose-500 text-white scale-[1.03] shadow-2xl shadow-orange-500/20"
                  : "bg-white border border-gray-100 hover:shadow-xl hover:shadow-gray-100/50"
                }`}
            >
              {plan.badge && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                  <span className="inline-flex items-center gap-1 text-xs font-semibold bg-yellow-400 text-gray-900 rounded-full px-3 py-1 shadow-sm">
                    <Sparkles className="w-3 h-3" /> {plan.badge}
                  </span>
                </div>
              )}
              <div className="mb-1">
                <h3 className="text-lg font-semibold">{plan.name}</h3>
                <p className={`text-sm ${plan.variant === "featured" ? "text-white/70" : "text-gray-400"}`}>{plan.desc}</p>
              </div>
              <div className="mb-6 mt-4">
                <span className="text-4xl font-heading font-bold">
                  ₹{yearly ? plan.yearly.toLocaleString() : plan.monthly.toLocaleString()}
                </span>
                <span className={`text-sm ${plan.variant === "featured" ? "text-white/60" : "text-gray-400"}`}>
                  /mo
                </span>
              </div>
              <ul className="space-y-3 mb-8">
                {plan.features.map((f) => (
                  <li key={f} className="flex items-center gap-2.5 text-sm">
                    <div className={`w-4 h-4 rounded-full flex items-center justify-center ${plan.variant === "featured" ? "bg-white/20" : "bg-green-50"
                      }`}>
                      <Check className={`w-3 h-3 ${plan.variant === "featured" ? "text-white" : "text-green-500"}`} />
                    </div>
                    {f}
                  </li>
                ))}
              </ul>
              <button
                type="button"
                onClick={() => navigate("/login")}
                className={`w-full rounded-full py-3 text-sm font-semibold transition-all hover:scale-[1.02] ${plan.variant === "featured"
                    ? "bg-white text-orange-600 hover:shadow-lg"
                    : "bg-gray-900 text-white hover:bg-gray-800"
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
