import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useScrollFadeIn } from "@/hooks/use-scroll-fade";
import { Check, Sparkles, Zap, Rocket, Building2 } from "lucide-react";

const plans = [
  {
    name: "Free",
    monthly: 0,
    yearly: 0,
    desc: "Try SlotAI forever — no card needed",
    icon: Zap,
    features: [
      "1 AI agent",
      "100 messages / month",
      "20 messages / day",
      "Widget branding",
      "Basic dashboard",
      "Community support",
    ],
    cta: "Get Started Free",
    variant: "default" as const,
  },
  {
    name: "Starter",
    monthly: 19,
    yearly: 16,
    desc: "For small businesses getting started",
    icon: Zap,
    trial: true,
    features: [
      "1 AI agent",
      "4,000 messages / month",
      "Widget branding",
      "Full analytics dashboard",
      "Email support",
    ],
    cta: "Start 7-Day Free Trial",
    variant: "default" as const,
  },
  {
    name: "Growth",
    monthly: 49,
    yearly: 41,
    desc: "For growing businesses",
    badge: "Most Popular",
    icon: Rocket,
    trial: true,
    features: [
      "2 AI agents",
      "10,000 messages / month",
      "2 hrs voice calling / month",
      "WhatsApp notifications",
      "Shopify integration",
      "Widget branding",
      "Priority support",
    ],
    cta: "Start 7-Day Free Trial",
    variant: "featured" as const,
  },
  {
    name: "Scale",
    monthly: 99,
    yearly: 83,
    desc: "For agencies & enterprises",
    icon: Building2,
    trial: true,
    features: [
      "3 AI agents",
      "20,000 messages / month",
      "10 hrs voice calling / month",
      "WhatsApp notifications",
      "Shopify integration",
      "Widget branding",
      "White-label option",
      "Dedicated account manager",
      "API access",
    ],
    cta: "Start 7-Day Free Trial",
    variant: "default" as const,
  },
];

export default function Pricing() {
  const ref = useScrollFadeIn();
  const [yearly, setYearly] = useState(false);
  const navigate = useNavigate();

  return (
    <section ref={ref} id="pricing" className="fade-in-section py-24 md:py-32 bg-white border-t border-neutral-100">
      <div className="max-w-[1200px] mx-auto px-6">
        <div className="text-center mb-16">
          <h2 className="font-heading font-black text-4xl sm:text-5xl md:text-[4rem] text-black tracking-tighter mb-6 leading-tight">
            Simple pricing. <span className="text-neutral-400">Serious results.</span>
          </h2>
          <p className="text-xl text-neutral-500 font-medium max-w-2xl mx-auto">
            Every paid plan includes a 7-day free trial. No credit card required to start.
          </p>
          
          {/* Toggle */}
          <div className="inline-flex items-center gap-2 mt-8 bg-neutral-100 rounded-full p-1.5 border border-neutral-200">
            <button
              onClick={() => setYearly(false)}
              className={`rounded-full px-6 py-2.5 text-sm font-bold transition-all ${
                !yearly ? "bg-white text-black shadow-sm" : "text-neutral-500 hover:text-black"
              }`}
            >
              Monthly
            </button>
            <button
              onClick={() => setYearly(true)}
              className={`rounded-full px-6 py-2.5 text-sm font-bold transition-all flex items-center gap-2 ${
                yearly ? "bg-white text-black shadow-sm" : "text-neutral-500 hover:text-black"
              }`}
            >
              Yearly <span className="text-[10px] uppercase tracking-wider bg-black text-white px-2 py-0.5 rounded-full">Save 17%</span>
            </button>
          </div>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {plans.map((plan) => {
            const isFeatured = plan.variant === "featured";
            
            return (
              <div
                key={plan.name}
                className={`rounded-[2rem] p-8 relative flex flex-col transition-all duration-300 ${
                  isFeatured
                    ? "bg-black text-white shadow-2xl scale-[1.02] border border-black/10"
                    : "bg-white border-2 border-neutral-100 hover:border-black/20"
                }`}
              >
                {plan.badge && (
                  <div className="absolute -top-4 left-1/2 -translate-x-1/2">
                    <span className="inline-flex items-center gap-1.5 text-xs bg-white text-black rounded-full px-4 py-1.5 font-bold shadow-xl border border-neutral-100">
                      <Sparkles className="w-3.5 h-3.5" />
                      {plan.badge}
                    </span>
                  </div>
                )}
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center mb-6 ${isFeatured ? "bg-white/10" : "bg-neutral-100"}`}>
                   <plan.icon className={`w-6 h-6 ${isFeatured ? "text-white" : "text-black"}`} />
                </div>
                <h3 className="text-2xl font-black tracking-tight mb-2">{plan.name}</h3>
                <p className={`text-sm mb-6 font-medium ${isFeatured ? "text-neutral-400" : "text-neutral-500"}`}>
                  {plan.desc}
                </p>
                <div className="mb-2 flex items-baseline gap-1">
                  <span className="text-5xl font-heading font-black tracking-tighter">
                    ${yearly ? plan.yearly : plan.monthly}
                  </span>
                  <span className={`text-base font-medium ${isFeatured ? "text-neutral-400" : "text-neutral-500"}`}>/mo</span>
                </div>
                {plan.trial ? (
                  <p className={`text-sm mb-8 font-medium ${isFeatured ? "text-neutral-400" : "text-neutral-500"}`}>
                    7-day free trial included
                  </p>
                ) : (
                  <p className={`text-sm mb-8 font-medium ${isFeatured ? "text-neutral-400" : "text-neutral-500"}`}>
                    Free forever
                  </p>
                )}
                
                <ul className="space-y-4 mb-8 flex-1">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-start gap-3 text-sm font-medium">
                      <div className={`mt-0.5 rounded-full p-0.5 shrink-0 ${isFeatured ? "bg-white text-black" : "bg-black text-white"}`}>
                         <Check className="w-3 h-3" />
                      </div>
                      <span className={isFeatured ? "text-neutral-200" : "text-neutral-600"}>{f}</span>
                    </li>
                  ))}
                </ul>
                <button
                  type="button"
                  onClick={() => navigate("/signup")}
                  className={`w-full rounded-full py-4 text-base font-bold transition-all hover:scale-105 ${
                    isFeatured
                      ? "bg-white text-black shadow-xl"
                      : "bg-black text-white shadow-xl"
                  }`}
                >
                  {plan.cta}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
