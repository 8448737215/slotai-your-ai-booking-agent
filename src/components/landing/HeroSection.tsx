import { useEffect } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Play, CheckCircle2 } from "lucide-react";

export default function HeroSection() {
  useEffect(() => {
    // Set config (opens only on user click)
    (window as any).SlotAI = { chatbotId: "05de1909-220b-444d-8e75-eb4b294dae7c", autoOpen: false };
    (window as any).__slotai_loaded = false;

    const s = document.createElement("script");
    s.id = "sai-landing-script";
    s.src = "https://cldgzafouuhrwvodumkx.supabase.co/functions/v1/widget-js?v=5.3&t=" + Date.now();
    s.async = true;
    document.body.appendChild(s);

    return () => {
      ["sai-widget", "sai-css", "sai-vars", "sai-font", "sai-landing-script", "sai-pop"].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.remove();
      });
      (window as any).__slotai_loaded = false;
      (window as any).SlotAI = undefined;
    };
  }, []);

  return (
    <section className="relative pt-36 pb-20 md:pt-48 md:pb-32 overflow-hidden bg-white" id="hero">
      <div className="max-w-[1200px] mx-auto px-6 relative z-10">
        
        {/* Massive Typography Hero */}
        <div className="text-center max-w-4xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 border border-neutral-200 rounded-full px-4 py-1.5 mb-8 bg-white shadow-sm hover:border-black transition-colors cursor-default">
            <span className="w-2 h-2 rounded-full bg-black animate-pulse" />
            <span className="text-sm font-bold text-neutral-800 tracking-tight">
              SlotAI 2.0 is now live
            </span>
          </div>

          <h1 className="font-heading font-black text-[3.5rem] leading-[1.0] tracking-tighter sm:text-[5.5rem] lg:text-[7rem] text-black mb-8">
            AI Agent <br />
            <span className="text-neutral-300">for your website.</span>
          </h1>

          <p className="text-xl md:text-2xl text-neutral-500 font-medium max-w-2xl mx-auto mb-12 tracking-tight leading-snug">
            Train once on your website. Your AI agent answers questions, books
            appointments, and handles calls — 24/7.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-10">
            <Link
              to="/login"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 font-bold bg-black text-white rounded-full px-8 py-4 text-lg hover:scale-105 transition-all shadow-xl shadow-black/10"
            >
              Start Building Free
              <ArrowRight className="w-5 h-5" />
            </Link>
            <a
              href="#demo"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 font-bold text-black bg-white rounded-full px-8 py-4 text-lg border-2 border-neutral-200 hover:border-black transition-all"
            >
              <Play className="w-5 h-5 fill-black" />
              Watch Demo
            </a>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-x-8 gap-y-3 text-sm font-bold text-neutral-400">
            {["No credit card required", "Setup in 3 minutes", "Free forever plan"].map((t) => (
              <span key={t} className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-neutral-300" />
                {t}
              </span>
            ))}
          </div>
        </div>

        {/* Mockup / "Video" Area */}
        <div className="relative max-w-5xl mx-auto mt-24 group">
          <div className="absolute -inset-1 bg-gradient-to-b from-neutral-200 to-transparent rounded-[2.5rem] blur-xl opacity-50 group-hover:opacity-75 transition-opacity duration-500" />
          
          <div className="relative rounded-[2rem] border-4 border-neutral-100 bg-white shadow-2xl overflow-hidden aspect-[16/10] md:aspect-video flex flex-col">
            {/* Browser Header */}
            <div className="h-12 border-b border-neutral-100 bg-neutral-50 flex items-center px-4 gap-2">
              <div className="flex gap-1.5">
                <div className="w-3 h-3 rounded-full bg-neutral-300" />
                <div className="w-3 h-3 rounded-full bg-neutral-300" />
                <div className="w-3 h-3 rounded-full bg-neutral-300" />
              </div>
              <div className="flex-1 mx-4">
                <div className="h-6 max-w-sm mx-auto bg-white rounded-md border border-neutral-200 flex items-center px-3 justify-center">
                  <span className="text-xs font-bold text-neutral-400">dashboard.slotai.in</span>
                </div>
              </div>
            </div>
            
            {/* Content Area - Real Dashboard Screenshot */}
            <div className="flex-1">
              <img
                src="/dashboard-preview.png"
                alt="SlotAI Dashboard"
                className="w-full h-full object-cover object-left-top"
                loading="eager"
              />
            </div>
          </div>
        </div>
        
      </div>
    </section>
  );
}
