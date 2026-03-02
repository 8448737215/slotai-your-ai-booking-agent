import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useScrollFadeIn } from "@/hooks/use-scroll-fade";
import { Check } from "lucide-react";

const plans = [
  {
    name: "Free",
    monthly: 0,
    yearly: 0,
    features: ["1 chatbot", "100 chats/mo", "50 bookings", "Basic dashboard", "No voice agent"],
    cta: "Get Started",
    variant: "default" as const,
  },
  {
    name: "Pro",
    monthly: 1499,
    yearly: 1249,
    badge: "Most Popular",
    features: [
      "2 chatbots",
      "Unlimited chats",
      "Unlimited bookings",
      "Voice agent",
      "Full analytics",
      "Remove branding",
    ],
    cta: "Start Free Trial",
    variant: "featured" as const,
  },
  {
    name: "Agency",
    monthly: 4999,
    yearly: 4166,
    features: [
      "10 chatbots",
      "Unlimited everything",
      "Voice agent",
      "White-label",
      "Priority support",
      "Custom integrations",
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
    <section ref={ref} id="pricing" className="fade-in-section py-20 md:py-28 bg-muted">
      <div className="max-w-5xl mx-auto px-6">
        <div className="text-center mb-10">
          <h2 className="font-heading text-3xl sm:text-4xl md:text-5xl mb-4">
            Simple pricing. Serious results.
          </h2>
          {/* Toggle */}
          <div className="inline-flex items-center gap-3 text-sm">
            <span className={yearly ? "text-muted-foreground" : "font-medium"}>Monthly</span>
            <button
              onClick={() => setYearly(!yearly)}
              className={`relative w-12 h-6 rounded-full transition-colors ${
                yearly ? "bg-primary" : "bg-border"
              }`}
            >
              <span
                className={`absolute top-0.5 w-5 h-5 rounded-full bg-card shadow transition-transform ${
                  yearly ? "translate-x-6" : "translate-x-0.5"
                }`}
              />
            </button>
            <span className={yearly ? "font-medium" : "text-muted-foreground"}>
              Yearly <span className="text-green text-xs font-medium">2 months free</span>
            </span>
          </div>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {plans.map((plan) => (
            <div
              key={plan.name}
              className={`rounded-xl p-7 ${
                plan.variant === "featured"
                  ? "bg-primary text-primary-foreground scale-[1.03] shadow-lg"
                  : "bg-card border border-border"
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-lg font-semibold">{plan.name}</h3>
                {plan.badge && (
                  <span className="text-xs bg-primary-foreground text-primary rounded-full px-2 py-0.5 font-medium">
                    {plan.badge}
                  </span>
                )}
              </div>
              <div className="mb-6">
                <span className="text-4xl font-heading">
                  ₹{yearly ? plan.yearly.toLocaleString() : plan.monthly.toLocaleString()}
                </span>
                <span className={`text-sm ${plan.variant === "featured" ? "text-primary-foreground/70" : "text-muted-foreground"}`}>
                  /mo
                </span>
              </div>
              <ul className="space-y-3 mb-8">
                {plan.features.map((f) => (
                  <li key={f} className="flex items-center gap-2 text-sm">
                    <Check className={`w-4 h-4 shrink-0 ${plan.variant === "featured" ? "text-green-foreground" : "text-green"}`} />
                    {f}
                  </li>
                ))}
              </ul>
              <button
                type="button"
                onClick={() => navigate("/login")}
                className={`w-full rounded-full py-2.5 text-sm font-medium transition-all hover:scale-[1.02] ${
                  plan.variant === "featured"
                    ? "bg-primary-foreground text-primary"
                    : "bg-primary text-primary-foreground"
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
