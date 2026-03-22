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
            
            {/* Content Area - Coded Dashboard Mockup */}
            <div className="flex-1 flex flex-col md:flex-row bg-[#f8f9fa] text-left overflow-hidden">
              {/* Sidebar Mini */}
              <div className="hidden md:flex flex-col w-[200px] bg-[#0A0A0A] text-white border-r border-neutral-800 shrink-0">
                <div className="px-5 py-5 flex items-center gap-2">
                  <div className="w-6 h-6 rounded-md bg-indigo-500 flex items-center justify-center">
                    <div className="w-3 h-3 bg-white mask-star" style={{ clipPath: 'polygon(50% 0%, 61% 35%, 98% 35%, 68% 57%, 79% 91%, 50% 70%, 21% 91%, 32% 57%, 2% 35%, 39% 35%)' }}></div>
                  </div>
                  <span className="font-heading font-bold text-lg tracking-tight">Slot AI</span>
                </div>
                <div className="px-3 py-2 space-y-4 flex-1 mt-2">
                  <div className="space-y-1">
                    <div className="h-8 rounded-lg bg-white/10 flex items-center px-3 border border-white/5 shadow-sm">
                      <div className="w-4 h-4 rounded bg-white/20 mr-2"></div>
                      <div className="h-3 w-16 bg-white/80 rounded-sm"></div>
                    </div>
                    {[1, 2, 3, 4].map(i => (
                      <div key={i} className="h-8 rounded-lg flex items-center px-3 hover:bg-white/5">
                        <div className="w-4 h-4 rounded bg-neutral-600 mr-2"></div>
                        <div className="h-2 w-20 bg-neutral-600 rounded-sm"></div>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="p-3">
                  <div className="flex items-center gap-2 px-2 py-2 rounded-lg bg-white/5 border border-white/5">
                    <div className="w-6 h-6 rounded-full bg-indigo-500 text-white flex items-center justify-center text-xs font-bold">L</div>
                    <div className="h-2 w-16 bg-white/60 rounded-sm"></div>
                  </div>
                </div>
              </div>

              {/* Main Content Mini */}
              <div className="flex-1 flex flex-col min-w-0 bg-white shadow-[-4px_0_12px_-4px_rgba(0,0,0,0.05)]">
                <header className="h-[60px] px-6 border-b border-neutral-100 flex items-center justify-between bg-white w-full">
                  <div className="h-4 w-32 bg-neutral-200 rounded-sm hidden sm:block"></div>
                  <div className="h-8 w-48 bg-neutral-100 rounded-full border border-transparent"></div>
                </header>
                <div className="flex-1 p-6 bg-neutral-50/50 w-full">
                  <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-3">
                      <h2 className="text-xl font-bold text-black border-r border-neutral-200 pr-3">AI Agent</h2>
                      <div className="flex items-center gap-1.5 px-2.5 py-0.5 bg-emerald-500/10 text-emerald-600 rounded-full text-[10px] font-bold border border-emerald-500/20">
                        <div className="w-1.5 h-1.5 rounded-full bg-emerald-500"></div> Ready
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
                    <div className="lg:col-span-2 space-y-5">
                      <div className="bg-white border border-neutral-200 rounded-2xl p-5 shadow-sm">
                        <div className="flex items-center gap-2 mb-3">
                          <div className="w-4 h-4 rounded bg-neutral-200"></div>
                          <div className="h-3 w-24 bg-neutral-800 rounded-sm"></div>
                        </div>
                        <div className="h-4 w-48 bg-black rounded-sm mb-3"></div>
                        <div className="space-y-1.5 mb-5">
                          <div className="h-2 w-full bg-neutral-200 rounded-sm"></div>
                          <div className="h-2 w-[90%] bg-neutral-200 rounded-sm"></div>
                          <div className="h-2 w-[75%] bg-neutral-200 rounded-sm"></div>
                        </div>
                        <div className="flex gap-2">
                          <div className="h-5 w-24 bg-indigo-50 border border-indigo-100 rounded-md"></div>
                          <div className="h-5 w-32 bg-indigo-50 border border-indigo-100 rounded-md"></div>
                        </div>
                      </div>
                      
                      <div className="bg-white border border-neutral-200 rounded-2xl p-5 shadow-sm h-[140px] flex flex-col">
                        <div className="flex items-center gap-2 mb-3">
                          <div className="w-4 h-4 rounded bg-neutral-200"></div>
                          <div className="h-3 w-32 bg-neutral-800 rounded-sm"></div>
                        </div>
                        <div className="flex-1 space-y-2">
                          <div className="flex justify-between items-center bg-neutral-50 p-2 rounded-lg border border-neutral-100">
                            <div className="h-2.5 w-32 bg-neutral-800 rounded-sm"></div>
                            <div className="h-4 w-16 bg-neutral-200 rounded-full"></div>
                          </div>
                          <div className="flex justify-between items-center bg-neutral-50 p-2 rounded-lg border border-neutral-100">
                            <div className="h-2.5 w-40 bg-neutral-800 rounded-sm"></div>
                            <div className="h-4 w-16 bg-neutral-200 rounded-full"></div>
                          </div>
                        </div>
                      </div>
                    </div>
                    
                    <div className="lg:col-span-1">
                       <div className="bg-white border border-neutral-200 rounded-2xl p-4 shadow-sm h-full flex flex-col relative overflow-hidden">
                          <div className="flex items-center gap-2 mb-5 border-b border-neutral-100 pb-3">
                             <div className="w-4 h-4 rounded bg-indigo-500 flex items-center justify-center">
                                <span className="text-[8px] text-white">AI</span>
                             </div>
                             <div className="h-3 w-32 bg-neutral-800 rounded-sm"></div>
                          </div>
                          
                          <div className="flex-1 space-y-4">
                             <div className="flex gap-2">
                                <div className="w-5 h-5 rounded-full bg-indigo-100 shrink-0"></div>
                                <div className="bg-neutral-50 border border-neutral-100 rounded-xl rounded-tl-sm p-3 w-[85%]">
                                   <div className="h-2 w-full bg-neutral-300 rounded-sm mb-1.5"></div>
                                   <div className="h-2 w-[80%] bg-neutral-300 rounded-sm"></div>
                                </div>
                             </div>
                             
                             <div className="flex gap-2 flex-row-reverse">
                                <div className="w-5 h-5 rounded-full bg-neutral-200 shrink-0"></div>
                                <div className="bg-black rounded-xl rounded-tr-sm p-3 w-[75%]">
                                   <div className="h-2 w-full bg-white/80 rounded-sm mb-1.5"></div>
                                   <div className="h-2 w-[60%] bg-white/80 rounded-sm"></div>
                                </div>
                             </div>
                             
                             <div className="flex gap-2">
                                <div className="w-5 h-5 rounded-full bg-indigo-100 shrink-0"></div>
                                <div className="bg-neutral-50 border border-neutral-100 rounded-xl rounded-tl-sm p-3 w-[90%]">
                                   <div className="h-2 w-full bg-neutral-300 rounded-sm mb-1.5"></div>
                                   <div className="h-2 w-full bg-neutral-300 rounded-sm mb-1.5"></div>
                                   <div className="h-2 w-[40%] bg-neutral-300 rounded-sm"></div>
                                </div>
                             </div>
                          </div>
                          
                          {/* Chat input placeholder */}
                          <div className="absolute bottom-4 left-4 right-4 h-10 bg-neutral-100 rounded-lg flex items-center px-3">
                            <div className="h-2 w-32 bg-neutral-300 rounded-sm"></div>
                            <div className="mt-auto mb-auto ml-auto w-6 h-6 bg-black rounded flex items-center justify-center">
                              <div className="w-0 h-0 border-t-[3px] border-t-transparent border-l-[4px] border-l-white border-b-[3px] border-b-transparent"></div>
                            </div>
                          </div>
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
