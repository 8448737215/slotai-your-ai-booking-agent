import { Link } from "react-router-dom";
import { ArrowRight, Star } from "lucide-react";
import HeroChatDemo from "./HeroChatDemo";

export default function HeroSection() {
  return (
    <section className="relative pt-36 pb-20 md:pt-44 md:pb-28 overflow-hidden" id="hero">
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute inset-0 dot-grid" />
      </div>

      <div className="max-w-6xl mx-auto px-6 relative z-10">
        <div className="text-center max-w-3xl mx-auto mb-16 md:mb-20">
          <div className="inline-flex items-center gap-2.5 rounded-full px-5 py-2 mb-8 border border-foreground/10 bg-foreground/[0.03]">
            <Star className="w-3.5 h-3.5 fill-foreground text-foreground" />
            <span className="text-xs text-foreground font-medium">
              Trusted by 500+ businesses
            </span>
          </div>

          <h1 className="font-heading text-5xl sm:text-6xl lg:text-[4.5rem] leading-[1.08] tracking-[-0.02em] mb-6 text-foreground">
            Turn Any Website Into an
            <br />
            <span className="underline decoration-foreground/20 decoration-4 underline-offset-8">AI Booking Assistant</span>
            <br />
            in Minutes
          </h1>

          <p className="text-base md:text-lg text-muted-foreground max-w-[520px] mx-auto mb-10 leading-relaxed">
            Paste your URL. We scan your site, build your AI agent,
            and embed it — zero code needed.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 mb-8">
            <Link
              to="/login"
              className="group inline-flex items-center gap-2 font-semibold bg-foreground text-background rounded-full px-8 py-4 text-sm hover:bg-foreground/90 hover:-translate-y-[2px] transition-all duration-300 active:scale-[0.98] shadow-[0_8px_30px_rgba(0,0,0,0.12)]"
            >
              Start Free
              <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
            </Link>
            <a
              href="#demo"
              className="inline-flex items-center gap-2 font-medium text-foreground rounded-full px-8 py-4 text-sm border border-foreground/15 bg-transparent hover:bg-foreground/[0.03] hover:border-foreground/25 transition-all duration-300"
            >
              Watch Demo
              <ArrowRight className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>

        <div className="relative max-w-5xl mx-auto">
          <div
            className="absolute -inset-4 md:-inset-8 rounded-[2rem] pointer-events-none"
            style={{
              boxShadow: "0 32px 80px rgba(0,0,0,0.08)",
            }}
          />

          <div className="relative rounded-[20px] border border-foreground/[0.08] bg-card overflow-hidden shadow-[0_32px_80px_rgba(0,0,0,0.06)]">
            <div className="flex items-center gap-2 px-5 py-3.5 bg-muted border-b border-foreground/[0.06]">
              <div className="flex gap-2">
                <span className="w-3 h-3 rounded-full bg-[#ff5f57]" />
                <span className="w-3 h-3 rounded-full bg-[#ffbd2e]" />
                <span className="w-3 h-3 rounded-full bg-[#28c840]" />
              </div>
              <div className="flex-1 flex justify-center">
                <div className="bg-background rounded-lg px-5 py-1.5 text-[11px] text-muted-foreground border border-foreground/[0.06] font-mono flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-green/20 flex items-center justify-center">
                    <div className="w-1.5 h-1.5 rounded-full bg-green" />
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
