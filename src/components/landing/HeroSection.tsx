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
            The AI Agent <br />
            <span className="text-neutral-300">for business.</span>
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
            
            {/* Content Area - Stylized Dashboard Mockup */}
            <div className="flex-1 bg-neutral-50 p-4 md:p-8 flex gap-8">
              {/* Sidebar Mock */}
              <div className="w-48 hidden md:flex flex-col gap-4">
                <div className="h-8 w-24 bg-neutral-200 rounded-md mb-4" />
                <div className="h-4 w-full bg-neutral-200 rounded-md" />
                <div className="h-4 w-3/4 bg-neutral-200 rounded-md" />
                <div className="h-4 w-5/6 bg-neutral-200 rounded-md" />
              </div>
              
              {/* Main Content Mock */}
              <div className="flex-1 flex flex-col gap-4 md:gap-6">
                <div className="h-10 md:h-12 w-1/3 bg-neutral-200 rounded-lg" />
                <div className="flex gap-4">
                  <div className="flex-1 h-24 md:h-32 bg-white border border-neutral-200 rounded-xl shadow-sm p-4 flex flex-col justify-between">
                    <div className="h-4 w-1/2 bg-neutral-100 rounded" />
                    <div className="h-6 md:h-8 w-1/3 bg-black rounded" />
                  </div>
                  <div className="flex-1 h-24 md:h-32 bg-white border border-neutral-200 rounded-xl shadow-sm p-4 flex flex-col justify-between hidden sm:flex">
                    <div className="h-4 w-1/2 bg-neutral-100 rounded" />
                    <div className="h-6 md:h-8 w-1/3 bg-black rounded" />
                  </div>
                </div>
                <div className="flex-1 bg-white border border-neutral-200 rounded-xl shadow-sm relative overflow-hidden group/video cursor-pointer">
                  <div className="absolute inset-0 flex items-center justify-center z-20 group-hover/video:bg-white/10 transition-colors">
                    <button className="w-16 h-16 bg-black text-white rounded-full flex items-center justify-center hover:scale-110 transition-transform shadow-2xl">
                       <Play className="w-6 h-6 fill-white ml-1" />
                    </button>
                  </div>
                  
                  {/* Fake UI inside the video container to look like an app */}
                  <div className="absolute inset-0 pointer-events-none p-4 md:p-6 flex flex-col opacity-40 blur-[1px]">
                     <div className="w-3/4 h-6 border border-neutral-100 bg-neutral-50 rounded-lg mb-6" />
                     <div className="flex-1 border border-neutral-100 rounded-lg flex gap-4 p-4">
                        <div className="w-1/3 h-full border border-neutral-100 rounded bg-neutral-50" />
                        <div className="flex-1 h-full border border-neutral-100 rounded flex flex-col gap-2 p-2">
                           <div className="w-full h-8 bg-neutral-50 rounded" />
                           <div className="w-2/3 h-8 bg-neutral-50 rounded ml-auto" />
                           <div className="w-full h-8 bg-neutral-50 rounded" />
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
