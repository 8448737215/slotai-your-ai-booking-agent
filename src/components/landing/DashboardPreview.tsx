import { 
  Bot, Calendar, MessageSquare, Phone, Clock, FileText, 
  Settings, UserCircle, Search, Sparkles, CheckCircle2,
  ChevronRight, BarChart3, Globe, Code, RefreshCw
} from "lucide-react";
import { useScrollFadeIn } from "@/hooks/use-scroll-fade";

export default function DashboardPreview() {
  const ref = useScrollFadeIn();

  return (
    <section ref={ref} className="fade-in-section py-24 bg-white relative overflow-hidden">
      {/* Background decorations */}
      <div className="absolute top-0 inset-x-0 h-40 bg-gradient-to-b from-neutral-50 to-transparent"></div>
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-primary/5 rounded-full blur-3xl opacity-50 pointer-events-none"></div>

      <div className="max-w-[1200px] mx-auto px-6 relative z-10">
        <div className="text-center mb-16 max-w-2xl mx-auto">
          <h2 className="font-heading font-black text-3xl md:text-5xl tracking-tight mb-4 text-neutral-900">
            Everything you need in one powerful dashboard.
          </h2>
          <p className="text-lg text-neutral-500 font-medium">
            Manage your AI agents, track conversations, and watch your bookings grow from a single, intuitive interface.
          </p>
        </div>

        {/* Browser Chrome Frame */}
        <div className="rounded-[1.5rem] bg-white border border-neutral-200 shadow-2xl overflow-hidden ring-1 ring-black/5 transform transition-transform duration-700 hover:scale-[1.01] hover:shadow-3xl">
          {/* Mac-style Window Controls */}
          <div className="flex items-center px-4 py-3 bg-neutral-50/80 border-b border-neutral-200 backdrop-blur-sm">
            <div className="flex gap-2">
              <div className="w-3 h-3 rounded-full bg-[#FF5F56] border border-[#E0443E]"></div>
              <div className="w-3 h-3 rounded-full bg-[#FFBD2E] border border-[#DEA123]"></div>
              <div className="w-3 h-3 rounded-full bg-[#27C93F] border border-[#1AAB29]"></div>
            </div>
            <div className="flex-1 flex justify-center">
              <div className="bg-white rounded-md text-[10px] font-medium text-neutral-500 px-6 py-1 border border-neutral-200 shadow-sm flex items-center gap-1.5">
                <Globe className="w-3 h-3" />
                dashboard.slotai.in
              </div>
            </div>
          </div>

          {/* Interactive Mockup Layout */}
          <div className="flex flex-col md:flex-row h-[700px] bg-[#f8f9fa] text-left">
            
            {/* Sidebar (Dark) */}
            <div className="hidden md:flex flex-col w-[240px] bg-[#0A0A0A] text-white overflow-y-auto border-r border-neutral-800" style={{ scrollbarWidth: 'none' }}>
              <div className="px-6 py-6 flex items-center gap-2.5">
                <Sparkles className="h-6 w-6 text-white" />
                <span className="font-heading font-bold text-xl tracking-tight">Slot AI</span>
              </div>

              <div className="flex-1 px-4 py-2 space-y-6">
                <div>
                  <div className="text-[10px] font-bold text-neutral-500 uppercase tracking-wider mb-3 px-2">Main</div>
                  <nav className="space-y-1">
                    {[
                      { icon: BarChart3, label: "Overview" },
                      { icon: Bot, label: "AI Agent", active: true },
                      { icon: Calendar, label: "Appointments" },
                      { icon: MessageSquare, label: "Chat History" },
                      { icon: Phone, label: "Call Logs" },
                      { icon: Clock, label: "Availability" },
                    ].map((item) => (
                      <div 
                        key={item.label}
                        className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                          item.active 
                            ? "bg-white/10 text-white shadow-sm ring-1 ring-white/5" 
                            : "text-neutral-400 hover:text-white hover:bg-white/5"
                        }`}
                      >
                        <item.icon className={`h-4.5 w-4.5 ${item.active ? "text-white" : "text-neutral-500"}`} />
                        {item.label}
                      </div>
                    ))}
                  </nav>
                </div>

                <div>
                  <div className="text-[10px] font-bold text-neutral-500 uppercase tracking-wider mb-3 px-2">Customize</div>
                  <nav className="space-y-1">
                    <div className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-neutral-400 hover:text-white hover:bg-white/5 transition-colors">
                      <Settings className="h-4.5 w-4.5 text-neutral-500" /> Widget Config
                    </div>
                    <div className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-neutral-400 hover:text-white hover:bg-white/5 transition-colors">
                      <Code className="h-4.5 w-4.5 text-neutral-500" /> Embed & Setup
                    </div>
                  </nav>
                </div>
              </div>

              <div className="p-4 mt-auto">
                <div className="flex items-center gap-3 px-3 py-3 rounded-xl bg-white/5 border border-white/5 hover:bg-white/10 transition-colors cursor-pointer">
                  <div className="w-8 h-8 rounded-full bg-indigo-500 text-white flex items-center justify-center font-bold text-sm shrink-0">
                    L
                  </div>
                  <div className="overflow-hidden">
                    <div className="text-sm font-semibold truncate leading-none mb-1">Lovable Inc</div>
                    <div className="text-[10px] text-neutral-400 truncate">Pro Plan</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Main Content Area */}
            <div className="flex-1 flex flex-col min-w-0 bg-white shadow-[-8px_0_24px_-8px_rgba(0,0,0,0.05)] relative z-10">
              
              {/* Header */}
              <header className="h-[72px] px-8 border-b border-neutral-100 flex items-center justify-between sticky top-0 bg-white/80 backdrop-blur-md z-20">
                <div className="flex items-center gap-4">
                  <h1 className="font-heading font-medium text-lg hidden sm:block text-black">Workspace</h1>
                </div>
                <div className="flex items-center gap-4">
                  <div className="relative group">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-neutral-400 group-focus-within:text-black transition-colors" />
                    <input 
                      type="text" 
                      placeholder="Search anything..." 
                      className="pl-9 pr-4 py-2 w-64 bg-neutral-100/80 hover:bg-neutral-100 focus:bg-white border focus:border-neutral-300 border-transparent rounded-full text-sm outline-none transition-all placeholder:text-neutral-400"
                    />
                  </div>
                </div>
              </header>

              {/* Scrollable Content */}
              <div className="flex-1 overflow-y-auto p-8 bg-neutral-50/50" style={{ scrollbarWidth: 'none' }}>
                <div className="max-w-5xl mx-auto space-y-8">
                  
                  {/* Page Title & Status */}
                  <div className="flex items-center gap-4">
                    <h2 className="text-2xl font-bold tracking-tight text-black">AI Agent</h2>
                    <div className="flex items-center gap-1.5 px-3 py-1 bg-emerald-500/10 text-emerald-600 rounded-full text-xs font-semibold border border-emerald-500/20">
                      <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></div>
                      Trained & Ready
                    </div>
                  </div>

                  <div className="flex items-center gap-2 text-neutral-800 border-b border-neutral-200 pb-2">
                    <Sparkles className="h-5 w-5 text-indigo-500" />
                    <h3 className="font-semibold text-lg">Website Intelligence Extraction</h3>
                  </div>

                  {/* Grid Layout */}
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    
                    {/* Left Column (Brand Identity & Services) */}
                    <div className="lg:col-span-2 space-y-6">
                      
                      {/* Brand Identity Card */}
                      <div className="bg-white border border-neutral-200 rounded-[1.5rem] p-6 shadow-sm hover:shadow-md transition-shadow">
                        <div className="flex items-center gap-2 mb-4">
                          <FileText className="w-4 h-4 text-neutral-400" />
                          <h4 className="font-bold text-sm text-black">Brand Identity</h4>
                        </div>
                        <h5 className="font-bold text-lg mb-2 text-black">SlotAI Custom AI Agent</h5>
                        <p className="text-sm text-neutral-500 leading-relaxed mb-6">
                          SlotAI is an AI-powered platform that automates customer interactions through chat and voice agents, enabling 24/7 appointment booking and seamless query resolution. It trains intimately on your website content to provide highly accurate, brand-aligned responses.
                        </p>
                        
                        <div className="space-y-4 mb-6">
                          <div>
                            <span className="text-xs font-semibold text-neutral-900 bg-neutral-100 px-2 py-1 rounded-md mb-2 inline-block">Personality Tone</span>
                            <div className="text-sm text-neutral-600">Friendly, Professional, and Helpful</div>
                          </div>
                          <div>
                            <span className="text-xs font-semibold text-neutral-900 bg-neutral-100 px-2 py-1 rounded-md mb-2 inline-block">Target Audience</span>
                            <div className="text-sm text-neutral-600">Small to medium businesses in service industries such as salons, clinics, spas, gyms, and coaching centers.</div>
                          </div>
                        </div>

                        <div>
                          <p className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider mb-2">Extracted Keywords</p>
                          <div className="flex flex-wrap gap-2">
                            {["AI booking agent", "24/7 customer service", "smart scheduling", "voice AI", "chat widget", "automation"].map(tag => (
                              <span key={tag} className="px-2.5 py-1 bg-indigo-50 text-indigo-600 border border-indigo-100 rounded-lg text-xs font-medium">
                                {tag}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>

                      {/* Detected Services Card */}
                      <div className="bg-white border border-neutral-200 rounded-[1.5rem] p-6 shadow-sm hover:shadow-md transition-shadow">
                        <div className="flex items-center gap-2 mb-4">
                          <CheckCircle2 className="w-4 h-4 text-neutral-400" />
                          <h4 className="font-bold text-sm text-black">Detected Services & Capabilities</h4>
                        </div>
                        <div className="space-y-3">
                          {[
                            { name: "Website AI Chat Widget", included: true },
                            { name: "Automated Voice Calling Agent", included: true },
                            { name: "Calendar Smart Scheduling", included: true },
                            { name: "Analytics & Dashboard Insights", included: true }
                          ].map((service, idx) => (
                            <div key={idx} className="flex justify-between items-center p-3 rounded-xl border border-neutral-100 bg-neutral-50/50 hover:bg-neutral-50 transition-colors">
                              <span className="text-sm font-semibold text-black">{service.name}</span>
                              <span className="text-xs font-medium bg-neutral-200/60 text-neutral-700 px-3 py-1 rounded-full">Included</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Right Column (Chat Tester) */}
                    <div className="lg:col-span-1">
                      <div className="bg-white border border-neutral-200 rounded-[1.5rem] shadow-sm flex flex-col hover:shadow-md transition-shadow h-full max-h-[600px]">
                        <div className="px-5 py-4 border-b border-neutral-100 flex items-center justify-between bg-neutral-50/50 rounded-t-[1.5rem]">
                          <div className="flex items-center gap-2">
                            <Bot className="w-4 h-4 text-indigo-500" />
                            <h4 className="font-bold text-sm text-black">Test Your AI Agent</h4>
                          </div>
                          <button className="text-neutral-400 hover:text-black transition-colors"><RefreshCw className="w-3.5 h-3.5" /></button>
                        </div>
                        
                        <div className="flex-1 p-4 flex flex-col gap-4 overflow-y-auto bg-neutral-50/30" style={{ scrollbarWidth: 'none' }}>
                          <div className="flex gap-2.5">
                            <div className="w-6 h-6 rounded-full bg-indigo-100 flex items-center justify-center shrink-0 mt-0.5">
                              <Sparkles className="w-3 h-3 text-indigo-600" />
                            </div>
                            <div className="bg-white border border-neutral-200 shadow-sm text-sm text-neutral-600 p-3 rounded-2xl rounded-tl-sm leading-relaxed">
                              👋 Hi! I'm your AI agent. You can test my responses here. Ask me about features or try booking an appointment!
                            </div>
                          </div>

                          <div className="flex gap-2.5 flex-row-reverse">
                            <div className="w-6 h-6 rounded-full bg-neutral-200 flex items-center justify-center shrink-0 mt-0.5">
                              <UserCircle className="w-4 h-4 text-neutral-500" />
                            </div>
                            <div className="bg-black text-white text-sm p-3 rounded-2xl rounded-tr-sm leading-relaxed max-w-[85%]">
                              Can you help me book a demo with the sales team tomorrow at 2 PM?
                            </div>
                          </div>

                          <div className="flex gap-2.5">
                            <div className="w-6 h-6 rounded-full bg-indigo-100 flex items-center justify-center shrink-0 mt-0.5">
                              <Sparkles className="w-3 h-3 text-indigo-600" />
                            </div>
                            <div className="bg-white border border-neutral-200 shadow-sm text-sm text-neutral-600 p-3 rounded-2xl rounded-tl-sm leading-relaxed">
                              I've checked the calendar, and 2:00 PM tomorrow is available. I've tentatively held this slot. Could I have your name and phone number?
                            </div>
                          </div>
                        </div>

                        <div className="p-3 border-t border-neutral-100 bg-white rounded-b-[1.5rem]">
                          <div className="relative">
                            <input 
                              type="text" 
                              placeholder="Type a test message..." 
                              className="w-full bg-neutral-100 border-transparent focus:bg-white focus:border-neutral-300 border rounded-xl py-2.5 pl-4 pr-10 text-sm outline-none transition-all placeholder:text-neutral-400 text-black"
                            />
                            <button className="absolute right-2 top-1/2 -translate-y-1/2 w-7 h-7 bg-black text-white rounded-lg flex items-center justify-center hover:bg-neutral-800 transition-colors">
                              <ChevronRight className="w-4 h-4" />
                            </button>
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
