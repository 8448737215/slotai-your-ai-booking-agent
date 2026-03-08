import { useScrollFadeIn } from "@/hooks/use-scroll-fade";
import { ArrowRight, Bot, Code } from "lucide-react";
import { Link } from "react-router-dom";

export default function DashboardPreview() {
  const ref = useScrollFadeIn();

  return (
    <section ref={ref} className="fade-in-section py-24 md:py-32">
      <div className="max-w-5xl mx-auto px-6 space-y-20">

        {/* Section A — AI Agent */}
        <div className="grid md:grid-cols-2 gap-12 items-center">
          <div>
            <h3 className="font-heading text-3xl md:text-4xl text-foreground leading-[1.1] tracking-[-0.02em] mb-4">
              Fast and intelligent
              <br />
              booking conversations
            </h3>
            <p className="text-sm text-muted-foreground leading-relaxed mb-6">
              Your AI handles the full booking flow — asks the right questions, checks availability, confirms appointments. No human needed.
            </p>
            <Link to="#demo" className="inline-flex items-center gap-2 text-sm font-semibold text-foreground hover:gap-3 transition-all">
              See How It Works <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="rounded-[20px] border border-foreground/[0.07] bg-card p-5 overflow-hidden shadow-[0_8px_30px_rgba(0,0,0,0.04)]">
            <div className="space-y-3">
              <div className="flex gap-2">
                <div className="w-7 h-7 rounded-lg bg-foreground flex items-center justify-center shrink-0">
                  <Bot className="w-3.5 h-3.5 text-background" />
                </div>
                <div className="bg-muted rounded-2xl rounded-bl-md px-4 py-2.5 text-sm text-foreground/70">
                  Hi! I'd love to help you book. What service are you looking for?
                </div>
              </div>
              <div className="flex justify-end">
                <div className="bg-foreground/[0.05] rounded-2xl rounded-br-md px-4 py-2.5 text-sm text-foreground/60">
                  I need a haircut tomorrow at 2 PM
                </div>
              </div>
              <div className="flex gap-2">
                <div className="w-7 h-7 rounded-lg bg-foreground flex items-center justify-center shrink-0">
                  <Bot className="w-3.5 h-3.5 text-background" />
                </div>
                <div className="bg-muted rounded-2xl rounded-bl-md px-4 py-2.5 text-sm text-foreground/70">
                  ✅ Done! You're booked for tomorrow at 2 PM. See you!
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Section B — Dashboard */}
        <div className="grid md:grid-cols-2 gap-12 items-center">
          <div className="order-2 md:order-1 rounded-[20px] border border-foreground/[0.07] bg-card overflow-hidden shadow-[0_8px_30px_rgba(0,0,0,0.04)]">
            <div className="flex items-center gap-2 px-4 py-3 bg-muted border-b border-foreground/[0.06]">
              <div className="flex gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#ff5f57]" />
                <span className="w-2.5 h-2.5 rounded-full bg-[#ffbd2e]" />
                <span className="w-2.5 h-2.5 rounded-full bg-[#28c840]" />
              </div>
              <span className="text-[10px] text-muted-foreground font-mono ml-2">app.slotai.in/dashboard</span>
            </div>
            <div className="p-5">
              <div className="grid grid-cols-3 gap-3 mb-4">
                {[
                  { label: "Bookings", value: "128", trend: "+23%" },
                  { label: "Chats", value: "342", trend: "+18%" },
                  { label: "Revenue", value: "₹52K", trend: "+30%" },
                ].map((stat) => (
                  <div key={stat.label} className="rounded-xl border border-foreground/[0.06] bg-muted p-3">
                    <p className="text-lg font-heading text-foreground">{stat.value}</p>
                    <div className="flex items-center gap-1.5 mt-1">
                      <span className="text-[10px] text-muted-foreground">{stat.label}</span>
                      <span className="text-[10px] text-green font-medium">{stat.trend}</span>
                    </div>
                  </div>
                ))}
              </div>
              <div className="flex items-end gap-2 h-16">
                {[40, 65, 45, 80, 60, 90, 75].map((h, i) => (
                  <div key={i} className="flex-1 bg-foreground/10 rounded-sm" style={{ height: `${h}%` }} />
                ))}
              </div>
            </div>
          </div>
          <div className="order-1 md:order-2">
            <h3 className="font-heading text-3xl md:text-4xl text-foreground leading-[1.1] tracking-[-0.02em] mb-4">
              Manage all bookings
              <br />
              from one dashboard
            </h3>
            <p className="text-sm text-muted-foreground leading-relaxed mb-6">
              See every conversation, booking, and customer detail in real time. Full analytics at your fingertips.
            </p>
            <Link to="/login" className="inline-flex items-center gap-2 text-sm font-semibold text-foreground hover:gap-3 transition-all">
              View Dashboard <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>

        {/* Section C — Embed */}
        <div className="grid md:grid-cols-2 gap-12 items-center">
          <div>
            <h3 className="font-heading text-3xl md:text-4xl text-foreground leading-[1.1] tracking-[-0.02em] mb-4">
              Two lines of code.
              <br />
              That's all it takes.
            </h3>
            <p className="text-sm text-muted-foreground leading-relaxed mb-6">
              Copy-paste our snippet. Works on any website — WordPress, Shopify, or custom built.
            </p>
            <Link to="/login" className="inline-flex items-center gap-2 text-sm font-semibold text-foreground hover:gap-3 transition-all">
              Get Your Widget <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="rounded-[20px] border border-foreground/[0.07] bg-card p-6 shadow-[0_8px_30px_rgba(0,0,0,0.04)]">
            <div className="flex items-center gap-2 mb-4">
              <Code className="w-4 h-4 text-foreground" />
              <span className="text-[11px] text-muted-foreground font-medium">Embed Code</span>
            </div>
            <div className="bg-foreground rounded-xl p-5 font-mono text-[12px] leading-loose overflow-x-auto">
              <div>
                <span className="text-foreground/40">{'<'}</span>
                <span className="text-background">script</span>
                <span className="text-foreground/40">{' src='}</span>
                <span className="text-green">"https://slotai.in/widget.js"</span>
                <span className="text-foreground/40">{'>'}</span>
              </div>
              <div>
                <span className="text-foreground/40">{'</'}</span>
                <span className="text-background">script</span>
                <span className="text-foreground/40">{'>'}</span>
              </div>
              <div className="mt-2">
                <span className="text-foreground/40">{'<'}</span>
                <span className="text-background">slotai-widget</span>
                <span className="text-foreground/40">{' id='}</span>
                <span className="text-green">"your-bot-id"</span>
                <span className="text-foreground/40">{' />'}</span>
              </div>
            </div>
          </div>
        </div>

      </div>
    </section>
  );
}
