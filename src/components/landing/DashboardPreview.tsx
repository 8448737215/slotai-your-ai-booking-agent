import { useScrollFadeIn } from "@/hooks/use-scroll-fade";
import { ArrowRight, Bot, CalendarDays, MessageSquare, BarChart3, Phone, Settings, TrendingUp, Code } from "lucide-react";
import { Link } from "react-router-dom";

export default function DashboardPreview() {
  const ref = useScrollFadeIn();

  return (
    <section ref={ref} className="fade-in-section py-24 md:py-32 bg-[#0a0a0a]">
      <div className="max-w-5xl mx-auto px-6 space-y-20">

        {/* Section A — AI Agent: text left, UI right */}
        <div className="grid md:grid-cols-2 gap-12 items-center">
          <div>
            <h3 className="font-heading text-3xl md:text-4xl text-white leading-[1.1] tracking-[-0.02em] mb-4">
              Fast and intelligent
              <br />
              <span className="text-brand">booking conversations</span>
            </h3>
            <p className="text-sm text-[#888] leading-relaxed mb-6">
              Your AI handles the full booking flow — asks the right questions, checks availability, confirms appointments. No human needed.
            </p>
            <Link to="#demo" className="inline-flex items-center gap-2 text-sm font-semibold text-brand hover:gap-3 transition-all">
              See How It Works <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="rounded-[20px] border border-[rgba(255,255,255,0.07)] bg-[#111] p-5 overflow-hidden">
            <div className="space-y-3">
              <div className="flex gap-2">
                <div className="w-7 h-7 rounded-lg bg-brand flex items-center justify-center shrink-0">
                  <Bot className="w-3.5 h-3.5 text-white" />
                </div>
                <div className="bg-[#1a1a1a] rounded-2xl rounded-bl-md px-4 py-2.5 text-sm text-[#ccc]">
                  Hi! I'd love to help you book. What service are you looking for?
                </div>
              </div>
              <div className="flex justify-end">
                <div className="bg-brand/15 rounded-2xl rounded-br-md px-4 py-2.5 text-sm text-brand">
                  I need a haircut tomorrow at 2 PM
                </div>
              </div>
              <div className="flex gap-2">
                <div className="w-7 h-7 rounded-lg bg-brand flex items-center justify-center shrink-0">
                  <Bot className="w-3.5 h-3.5 text-white" />
                </div>
                <div className="bg-[#1a1a1a] rounded-2xl rounded-bl-md px-4 py-2.5 text-sm text-[#ccc]">
                  ✅ Done! You're booked for tomorrow at 2 PM. See you!
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Section B — Dashboard: UI left, text right */}
        <div className="grid md:grid-cols-2 gap-12 items-center">
          <div className="order-2 md:order-1 rounded-[20px] border border-[rgba(255,255,255,0.07)] bg-[#111] overflow-hidden">
            <div className="flex items-center gap-2 px-4 py-3 bg-[#0a0a0a] border-b border-[rgba(255,255,255,0.06)]">
              <div className="flex gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#ff5f57]" />
                <span className="w-2.5 h-2.5 rounded-full bg-[#ffbd2e]" />
                <span className="w-2.5 h-2.5 rounded-full bg-[#28c840]" />
              </div>
              <span className="text-[10px] text-[#444] font-mono ml-2">app.slotai.in/dashboard</span>
            </div>
            <div className="p-5">
              <div className="grid grid-cols-3 gap-3 mb-4">
                {[
                  { label: "Bookings", value: "128", trend: "+23%" },
                  { label: "Chats", value: "342", trend: "+18%" },
                  { label: "Revenue", value: "₹52K", trend: "+30%" },
                ].map((stat) => (
                  <div key={stat.label} className="rounded-xl border border-[rgba(255,255,255,0.06)] bg-[#0d0d0d] p-3">
                    <p className="text-lg font-heading text-white">{stat.value}</p>
                    <div className="flex items-center gap-1.5 mt-1">
                      <span className="text-[10px] text-[#555]">{stat.label}</span>
                      <span className="text-[10px] text-green font-medium">{stat.trend}</span>
                    </div>
                  </div>
                ))}
              </div>
              <div className="flex items-end gap-2 h-16">
                {[40, 65, 45, 80, 60, 90, 75].map((h, i) => (
                  <div key={i} className="flex-1 bg-brand/15 rounded-sm" style={{ height: `${h}%` }} />
                ))}
              </div>
            </div>
          </div>
          <div className="order-1 md:order-2">
            <h3 className="font-heading text-3xl md:text-4xl text-white leading-[1.1] tracking-[-0.02em] mb-4">
              Manage all bookings
              <br />
              <span className="text-brand">from one dashboard</span>
            </h3>
            <p className="text-sm text-[#888] leading-relaxed mb-6">
              See every conversation, booking, and customer detail in real time. Full analytics at your fingertips.
            </p>
            <Link to="/login" className="inline-flex items-center gap-2 text-sm font-semibold text-brand hover:gap-3 transition-all">
              View Dashboard <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>

        {/* Section C — Embed: text left, code right */}
        <div className="grid md:grid-cols-2 gap-12 items-center">
          <div>
            <h3 className="font-heading text-3xl md:text-4xl text-white leading-[1.1] tracking-[-0.02em] mb-4">
              Two lines of code.
              <br />
              <span className="text-brand">That's all it takes.</span>
            </h3>
            <p className="text-sm text-[#888] leading-relaxed mb-6">
              Copy-paste our snippet. Works on any website — WordPress, Shopify, or custom built.
            </p>
            <Link to="/login" className="inline-flex items-center gap-2 text-sm font-semibold text-brand hover:gap-3 transition-all">
              Get Your Widget <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="rounded-[20px] border border-[rgba(255,255,255,0.07)] bg-[#111] p-6">
            <div className="flex items-center gap-2 mb-4">
              <Code className="w-4 h-4 text-brand" />
              <span className="text-[11px] text-[#888] font-medium">Embed Code</span>
            </div>
            <div className="bg-[#0d0d0d] rounded-xl p-5 border border-[rgba(255,255,255,0.06)] font-mono text-[12px] leading-loose overflow-x-auto">
              <div>
                <span className="text-[#555]">{'<'}</span>
                <span className="text-brand">script</span>
                <span className="text-[#555]">{' src='}</span>
                <span className="text-green">"https://slotai.in/widget.js"</span>
                <span className="text-[#555]">{'>'}</span>
              </div>
              <div>
                <span className="text-[#555]">{'</'}</span>
                <span className="text-brand">script</span>
                <span className="text-[#555]">{'>'}</span>
              </div>
              <div className="mt-2">
                <span className="text-[#555]">{'<'}</span>
                <span className="text-brand">slotai-widget</span>
                <span className="text-[#555]">{' id='}</span>
                <span className="text-green">"your-bot-id"</span>
                <span className="text-[#555]">{' />'}</span>
              </div>
            </div>
          </div>
        </div>

      </div>
    </section>
  );
}
