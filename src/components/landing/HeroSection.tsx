import { Link } from "react-router-dom";
import { ArrowRight, Star } from "lucide-react";
import HeroChatDemo from "./HeroChatDemo";

export default function HeroSection() {
  return (
    <section className="relative pt-36 pb-20 md:pt-44 md:pb-28 overflow-hidden" id="hero">
      {/* Background */}
      <div className="absolute inset-0 pointer-events-none">
        <div
          className="absolute top-[-20%] left-1/2 -translate-x-1/2 w-[800px] h-[600px]"
          style={{
            background: "radial-gradient(ellipse 60% 40% at 50% 0%, rgba(249,115,22,0.06) 0%, transparent 70%)",
          }}
        />
        <div className="absolute inset-0 dot-grid" />
      </div>

      <div className="max-w-6xl mx-auto px-6 relative z-10">
        <div className="text-center max-w-3xl mx-auto mb-16 md:mb-20">
          {/* Trust badge */}
          <div className="inline-flex items-center gap-2.5 rounded-full px-5 py-2 mb-8 border border-[rgba(249,115,22,0.3)] bg-[rgba(249,115,22,0.05)]">
            <Star className="w-3.5 h-3.5 fill-brand text-brand" />
            <span className="text-xs text-brand font-medium">
              Trusted by 500+ businesses
            </span>
          </div>

          <h1 className="font-heading text-5xl sm:text-6xl lg:text-[4.5rem] leading-[1.08] tracking-[-0.02em] mb-6 text-white">
            Turn Any Website Into an
            <br />
            <span className="text-brand">AI Booking Assistant</span>
            <br />
            in Minutes
          </h1>

          <p className="text-base md:text-lg text-[#888] max-w-[520px] mx-auto mb-10 leading-relaxed">
            Paste your URL. We scan your site, build your AI agent,
            and embed it — zero code needed.
          </p>

          {/* CTA */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 mb-8">
            <Link
              to="/login"
              className="group inline-flex items-center gap-2 font-semibold bg-brand text-white rounded-full px-8 py-4 text-sm hover:brightness-110 hover:-translate-y-[2px] transition-all duration-300 active:scale-[0.98] shadow-[0_8px_30px_rgba(249,115,22,0.25)]"
            >
              Start Free
              <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
            </Link>
            <a
              href="#demo"
              className="inline-flex items-center gap-2 font-medium text-white rounded-full px-8 py-4 text-sm border border-[rgba(255,255,255,0.15)] bg-transparent hover:bg-[rgba(255,255,255,0.05)] hover:border-[rgba(255,255,255,0.25)] transition-all duration-300"
            >
              Watch Demo
              <ArrowRight className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>

        {/* Dashboard preview card */}
        <div className="relative max-w-5xl mx-auto">
          <div
            className="absolute -inset-4 md:-inset-8 rounded-[2rem] pointer-events-none"
            style={{
              boxShadow: "0 0 80px rgba(249,115,22,0.1), 0 32px 80px rgba(0,0,0,0.5)",
            }}
          />

          <div className="relative rounded-[20px] border border-[rgba(255,255,255,0.08)] bg-[#111] overflow-hidden shadow-[0_32px_80px_rgba(0,0,0,0.5)]">
            {/* Browser chrome */}
            <div className="flex items-center gap-2 px-5 py-3.5 bg-[#0a0a0a] border-b border-[rgba(255,255,255,0.06)]">
              <div className="flex gap-2">
                <span className="w-3 h-3 rounded-full bg-[#ff5f57]" />
                <span className="w-3 h-3 rounded-full bg-[#ffbd2e]" />
                <span className="w-3 h-3 rounded-full bg-[#28c840]" />
              </div>
              <div className="flex-1 flex justify-center">
                <div className="bg-[#1a1a1a] rounded-lg px-5 py-1.5 text-[11px] text-[#555] border border-[rgba(255,255,255,0.06)] font-mono flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-[rgba(40,200,64,0.2)] flex items-center justify-center">
                    <div className="w-1.5 h-1.5 rounded-full bg-[#28c840]" />
                  </div>
                  yourwebsite.com
                </div>
              </div>
              <div className="w-16" />
            </div>

            <HeroChatDemo />
          </div>
        </div>
      </div>
    </section>
  );
}
