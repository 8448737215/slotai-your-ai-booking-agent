import { useScrollFadeIn } from "@/hooks/use-scroll-fade";
import { ShoppingBag, Calendar, MessageSquare, Globe, ArrowRight, Zap } from "lucide-react";

const integrations = [
  {
    icon: ShoppingBag,
    name: "Shopify",
    desc: "Track orders, answer product queries, and handle returns via AI chat & voice.",
    status: "Coming Soon",
    color: "bg-green/8 text-green border-green/15",
    features: ["Order tracking", "Product Q&A", "Return handling"],
  },
  {
    icon: MessageSquare,
    name: "WhatsApp",
    desc: "Extend your AI agent to WhatsApp. Same intelligence, customers' favorite channel.",
    status: "Coming Soon",
    color: "bg-green/8 text-green border-green/15",
    features: ["Auto replies", "Appointment booking", "Broadcast reminders"],
  },
  {
    icon: Calendar,
    name: "Google Calendar",
    desc: "Two-way sync with Google Calendar. Real-time availability, zero conflicts.",
    status: "Available",
    color: "bg-blue/8 text-blue border-blue/15",
    features: ["2-way sync", "Real-time slots", "Team calendars"],
  },
  {
    icon: Globe,
    name: "Any Website",
    desc: "One script tag to embed on WordPress, Wix, Squarespace, Shopify, or custom sites.",
    status: "Available",
    color: "bg-amber/8 text-amber border-amber/15",
    features: ["1-line embed", "All platforms", "Auto-theming"],
  },
];

export default function Integrations() {
  const ref = useScrollFadeIn();

  return (
    <section ref={ref} className="fade-in-section py-24 md:py-32 bg-muted/50">
      <div className="max-w-6xl mx-auto px-6">
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 border border-border rounded-full px-4 py-1.5 mb-6 bg-card shadow-sm">
            <Zap className="w-3.5 h-3.5 text-amber" />
            <span className="text-sm text-muted-foreground">Integrations</span>
          </div>
          <h2 className="font-heading text-3xl sm:text-4xl md:text-5xl mb-4">
            Connects with tools
            <br className="hidden sm:block" />
            <span className="italic">you already use.</span>
          </h2>
          <p className="text-muted-foreground text-lg max-w-xl mx-auto">
            SlotAI plugs into your existing workflow. More integrations shipping every month.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 gap-5">
          {integrations.map((item) => (
            <div
              key={item.name}
              className="group rounded-2xl border border-border bg-card p-7 hover:shadow-lg hover:-translate-y-1 transition-all duration-300 relative overflow-hidden"
            >
              <div className="flex items-start justify-between mb-5">
                <div className={`w-12 h-12 rounded-2xl ${item.color} flex items-center justify-center border`}>
                  <item.icon className="w-5 h-5" />
                </div>
                <span
                  className={`text-xs font-medium px-3 py-1 rounded-full ${
                    item.status === "Available"
                      ? "bg-green/8 text-green border border-green/15"
                      : "bg-amber/8 text-amber border border-amber/15"
                  }`}
                >
                  {item.status}
                </span>
              </div>

              <h3 className="text-lg font-semibold mb-2">{item.name}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed mb-5">{item.desc}</p>

              <div className="flex flex-wrap gap-2">
                {item.features.map((f) => (
                  <span
                    key={f}
                    className="text-xs text-muted-foreground bg-muted rounded-full px-3 py-1 border border-border"
                  >
                    {f}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Voice AI for e-commerce CTA */}
        <div className="mt-12 rounded-2xl border border-border bg-card p-8 md:p-10 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-blue/[0.03] rounded-full blur-3xl pointer-events-none" />
          <div className="relative grid md:grid-cols-[1fr_auto] gap-6 items-center">
            <div>
              <p className="text-xs uppercase tracking-widest text-blue font-medium mb-3">Coming Soon</p>
              <h3 className="text-2xl font-heading mb-3">
                Voice AI for E-commerce
              </h3>
              <p className="text-muted-foreground leading-relaxed max-w-lg">
                Imagine your customers calling and saying <span className="italic">"Track my order"</span> — 
                and the AI pulls their order status from Shopify instantly. Or handles returns, product questions, 
                and shipping queries — all through natural voice conversation.
              </p>
            </div>
            <a
              href="/login"
              className="inline-flex items-center gap-2 font-medium bg-foreground text-background rounded-full px-6 py-3 text-sm hover:shadow-lg transition-all whitespace-nowrap"
            >
              Join Waitlist
              <ArrowRight className="w-4 h-4" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
