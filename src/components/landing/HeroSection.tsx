import { Link } from "react-router-dom";
import { Check, ArrowRight, Sparkles } from "lucide-react";
import ChatWidget from "./ChatWidget";

export default function HeroSection() {
  return (
    <section className="relative pt-28 pb-20 md:pt-36 md:pb-28 overflow-hidden" id="hero">
      {/* Gradient background */}
      <div className="absolute inset-0 -z-10">
        <div className="absolute inset-0 bg-gradient-to-br from-orange-50 via-rose-50 to-amber-50" />
        <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-gradient-to-bl from-rose-200/40 via-orange-200/30 to-transparent rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-gradient-to-tr from-amber-200/30 via-orange-100/20 to-transparent rounded-full blur-3xl" />
      </div>

      <div className="max-w-7xl mx-auto px-6">
        <div className="text-center max-w-4xl mx-auto mb-16">
          {/* Pill badge */}
          <div className="inline-flex items-center gap-2 bg-white/80 backdrop-blur-sm border border-orange-200/60 rounded-full px-5 py-2 mb-8 shadow-sm">
            <Sparkles className="w-4 h-4 text-orange-500" />
            <span className="text-sm text-gray-600 font-medium">
              Trusted by 50+ businesses across India
            </span>
          </div>

          <h1 className="font-heading text-5xl sm:text-6xl lg:text-7xl leading-[1.08] tracking-tight mb-6">
            AI Agent for
            <br />
            <span className="bg-gradient-to-r from-orange-500 via-rose-500 to-red-500 bg-clip-text text-transparent">your website</span>
          </h1>

          <p className="text-lg md:text-xl text-gray-500 max-w-2xl mx-auto mb-10 leading-relaxed">
            Train an AI agent on your website in minutes. It answers customer questions, books appointments, and handles inquiries — 24/7. No code needed.
          </p>

          {/* CTAs */}
          <div className="flex flex-wrap items-center justify-center gap-4 mb-8">
            <Link
              to="/login"
              className="inline-flex items-center gap-2 font-semibold bg-gradient-to-r from-orange-500 to-rose-500 text-white rounded-full px-8 py-3.5 text-base hover:shadow-lg hover:shadow-orange-500/25 hover:scale-[1.02] transition-all"
            >
              Start for Free <ArrowRight className="w-4 h-4" />
            </Link>
            <a
              href="#demo"
              className="inline-flex items-center gap-2 font-medium text-gray-700 bg-white/70 backdrop-blur-sm rounded-full px-8 py-3.5 text-base border border-gray-200 hover:bg-white hover:shadow-md transition-all"
            >
              Watch Demo ↓
            </a>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm text-gray-500">
            {["Free forever plan", "Setup in 5 minutes", "No credit card"].map((t) => (
              <span key={t} className="flex items-center gap-1.5">
                <Check className="w-4 h-4 text-green-500" />
                {t}
              </span>
            ))}
          </div>
        </div>

        {/* Product Preview — Chat widget mockup */}
        <div className="relative max-w-4xl mx-auto">
          <div className="absolute inset-0 bg-gradient-to-t from-orange-50 to-transparent z-10 pointer-events-none rounded-b-2xl" style={{ height: "30%", bottom: 0, top: "auto" }} />
          <div className="bg-white rounded-2xl shadow-2xl shadow-gray-900/10 border border-gray-200/60 overflow-hidden">
            {/* Browser bar mockup */}
            <div className="flex items-center gap-2 px-4 py-3 bg-gray-50 border-b border-gray-100">
              <div className="flex gap-1.5">
                <div className="w-3 h-3 rounded-full bg-red-400" />
                <div className="w-3 h-3 rounded-full bg-yellow-400" />
                <div className="w-3 h-3 rounded-full bg-green-400" />
              </div>
              <div className="flex-1 mx-4">
                <div className="bg-white rounded-md px-3 py-1.5 text-xs text-gray-400 border border-gray-200 max-w-sm mx-auto text-center">
                  yourbusiness.com
                </div>
              </div>
            </div>
            {/* Content area with widget preview */}
            <div className="relative p-8 md:p-12 min-h-[280px] bg-gradient-to-br from-gray-50 to-white">
              <div className="flex gap-3 mb-6">
                <div className="h-3 rounded-full bg-gray-200 w-32" />
                <div className="h-3 rounded-full bg-gray-100 w-20" />
              </div>
              <div className="flex gap-3 mb-4">
                <div className="h-3 rounded-full bg-gray-100 w-48" />
                <div className="h-3 rounded-full bg-gray-100 w-28" />
              </div>
              <div className="flex gap-3 mb-8">
                <div className="h-3 rounded-full bg-gray-100 w-36" />
              </div>
              <div className="grid grid-cols-3 gap-4 mb-6">
                <div className="h-20 rounded-xl bg-gray-100/80" />
                <div className="h-20 rounded-xl bg-gray-100/80" />
                <div className="h-20 rounded-xl bg-gray-100/80" />
              </div>

              {/* Floating chat widget mockup (bottom-right) */}
              <div className="absolute bottom-4 right-4 md:bottom-6 md:right-6">
                <div className="bg-white rounded-2xl shadow-xl border border-gray-200 w-[260px] overflow-hidden">
                  <div className="bg-gradient-to-r from-orange-500 to-rose-500 text-white px-4 py-3 flex items-center gap-2">
                    <div className="w-7 h-7 rounded-full bg-white/20 flex items-center justify-center text-[10px]">🤖</div>
                    <span className="text-sm font-medium">AI Assistant</span>
                  </div>
                  <div className="p-3 space-y-2">
                    <div className="bg-gray-100 rounded-xl rounded-bl-sm px-3 py-2 text-[11px] text-gray-700">
                      Hi! How can I help you today? 👋
                    </div>
                    <div className="bg-orange-500 text-white rounded-xl rounded-br-sm px-3 py-2 text-[11px] ml-auto max-w-[80%]">
                      I'd like to book an appointment
                    </div>
                    <div className="bg-gray-100 rounded-xl rounded-bl-sm px-3 py-2 text-[11px] text-gray-700">
                      Sure! What service would you like? We have:
                      <br />✂️ Haircut · 💇 Coloring · 💅 Spa
                    </div>
                  </div>
                  <div className="px-3 pb-3">
                    <div className="flex gap-2 items-center border border-gray-200 rounded-full px-3 py-1.5">
                      <span className="text-[10px] text-gray-400 flex-1">Type a message...</span>
                      <div className="w-5 h-5 rounded-full bg-orange-500 flex items-center justify-center">
                        <ArrowRight className="w-3 h-3 text-white" />
                      </div>
                    </div>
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
