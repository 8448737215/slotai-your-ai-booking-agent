import { Link } from "react-router-dom";
import { Check, Star } from "lucide-react";

export default function HeroSection() {
  return (
    <section className="relative pt-28 pb-20 md:pt-36 md:pb-28 overflow-hidden landing-bg" id="hero">
      {/* Background effects */}
      <div className="absolute inset-0 landing-dot-grid" />
      <div className="absolute top-0 left-[10%] w-[500px] h-[500px] bg-[#6ee7b7]/8 rounded-full blur-[120px]" />
      <div className="absolute top-[10%] right-[10%] w-[400px] h-[400px] bg-[#818cf8]/8 rounded-full blur-[120px]" />

      <div className="relative max-w-7xl mx-auto px-6">
        <div className="grid md:grid-cols-[1.3fr_1fr] gap-12 md:gap-16 items-center">
          {/* Left */}
          <div>
            {/* Pill badge */}
            <div className="gradient-border-pill inline-flex items-center gap-2 px-5 py-2 mb-8">
              <span className="text-[#6ee7b7] text-sm">✦</span>
              <span className="text-sm text-[#e2e8f0]/70">AI-Powered · No-Code Setup</span>
            </div>

            <h1 className="landing-heading font-extrabold text-5xl sm:text-6xl lg:text-[64px] leading-[1.08] tracking-tight mb-6 text-[#e2e8f0]">
              AI Agent for
              <br />
              <span className="shimmer-text">Your Website</span>
            </h1>

            <p className="text-lg text-[#4a5568] max-w-lg mb-8 leading-relaxed">
              Train an AI agent on your website in minutes. It answers customer questions, books appointments, and handles inquiries — 24/7. No code needed.
            </p>

            {/* CTAs */}
            <div className="flex flex-wrap items-center gap-4 mb-8">
              <Link
                to="/login"
                className="inline-flex items-center gap-1.5 font-semibold bg-[#6ee7b7] text-[#0a0a0f] rounded-full px-7 py-3 text-base hover:shadow-lg hover:shadow-[#6ee7b7]/20 hover:scale-[1.02] transition-all"
              >
                Start Free →
              </Link>
              <a
                href="#demo"
                className="inline-flex items-center gap-1.5 font-medium text-[#e2e8f0] rounded-full px-7 py-3 text-base border border-[#1e1e2e] hover:border-[#6ee7b7]/30 hover:bg-[#6ee7b7]/5 transition-all"
              >
                Watch Demo ↓
              </a>
            </div>

            {/* Trust row */}
            <div className="flex items-center gap-3 text-sm text-[#4a5568]">
              <div className="flex gap-0.5">
                {[1, 2, 3, 4, 5].map(i => (
                  <Star key={i} className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                ))}
              </div>
              <span>500+ businesses live</span>
            </div>
          </div>

          {/* Right — CSS-only Chat Mockup */}
          <div className="relative flex justify-center">
            {/* Floating stat cards */}
            <div className="absolute -top-4 -left-4 glass-card px-3 py-2 animate-float z-20">
              <span className="text-xs text-[#e2e8f0]">📅 <span className="landing-mono text-[#6ee7b7] font-semibold">47</span> bookings today</span>
            </div>
            <div className="absolute top-1/2 -right-4 glass-card px-3 py-2 animate-float-delay-1 z-20">
              <span className="text-xs text-[#e2e8f0]">⚡ Reply in <span className="landing-mono text-[#818cf8] font-semibold">1.2s</span></span>
            </div>
            <div className="absolute -bottom-2 left-4 glass-card px-3 py-2 animate-float-delay-2 z-20">
              <span className="text-xs text-[#e2e8f0]">🌐 <span className="landing-mono text-[#6ee7b7] font-semibold">12</span> languages</span>
            </div>

            {/* Chat window */}
            <div className="glass-card w-[340px] sm:w-[380px] overflow-hidden animate-float-delay-3" style={{ animationDuration: '6s' }}>
              {/* Header */}
              <div className="flex items-center gap-3 px-5 py-4 border-b border-white/5">
                <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[#6ee7b7] to-[#818cf8] flex items-center justify-center text-sm font-bold text-[#0a0a0f]">A</div>
                <div className="flex-1">
                  <p className="text-sm font-semibold text-[#e2e8f0]">Aria · Serenity Spa</p>
                  <div className="flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-[#6ee7b7] animate-pulse-dot" />
                    <span className="text-[10px] text-[#4a5568]">Online</span>
                  </div>
                </div>
              </div>

              {/* Messages */}
              <div className="px-4 py-4 space-y-3 min-h-[240px]">
                <div className="flex justify-start">
                  <div className="max-w-[80%] rounded-2xl rounded-bl-sm px-4 py-2.5 text-sm bg-white/5 text-[#e2e8f0]/90">
                    Welcome to Serenity Spa! 🧖‍♀️ How can I help you today?
                  </div>
                </div>
                <div className="flex justify-end">
                  <div className="max-w-[80%] rounded-2xl rounded-br-sm px-4 py-2.5 text-sm bg-gradient-to-r from-[#6ee7b7]/20 to-[#818cf8]/20 text-[#e2e8f0]">
                    What's the price for a deep tissue massage?
                  </div>
                </div>
                <div className="flex justify-start">
                  <div className="max-w-[80%] rounded-2xl rounded-bl-sm px-4 py-2.5 text-sm bg-white/5 text-[#e2e8f0]/90">
                    Our Deep Tissue Massage is <span className="text-[#6ee7b7] font-semibold">₹2,500</span> for 60min. Would you like to book a slot?
                  </div>
                </div>
                {/* Typing indicator */}
                <div className="flex justify-start">
                  <div className="rounded-2xl rounded-bl-sm px-4 py-3 bg-white/5 flex gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-[#6ee7b7] typing-dot" />
                    <span className="w-2 h-2 rounded-full bg-[#6ee7b7] typing-dot" />
                    <span className="w-2 h-2 rounded-full bg-[#6ee7b7] typing-dot" />
                  </div>
                </div>
              </div>

              {/* Quick replies */}
              <div className="px-4 pb-3 flex gap-2 flex-wrap">
                {["Book Now", "View Services", "Hours"].map(label => (
                  <span key={label} className="text-[11px] px-3 py-1.5 rounded-full border border-[#1e1e2e] text-[#4a5568] hover:border-[#6ee7b7]/30 hover:text-[#6ee7b7] transition-all cursor-pointer">
                    {label}
                  </span>
                ))}
              </div>

              {/* Input */}
              <div className="px-4 pb-4">
                <div className="flex items-center gap-2 border border-[#1e1e2e] rounded-full px-4 py-2.5">
                  <span className="text-sm text-[#4a5568] flex-1">Type a message...</span>
                  <div className="w-7 h-7 rounded-full bg-gradient-to-r from-[#6ee7b7] to-[#818cf8] flex items-center justify-center">
                    <span className="text-[10px] text-[#0a0a0f]">↑</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
