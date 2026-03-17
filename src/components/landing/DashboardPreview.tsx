import { useScrollFadeIn } from "@/hooks/use-scroll-fade";
import { CalendarDays, MessageSquare, BarChart3, TrendingUp, Users, Phone, ArrowUpRight } from "lucide-react";

export default function DashboardPreview() {
  const ref = useScrollFadeIn();

  return (
    <section ref={ref} className="fade-in-section py-24 md:py-32 bg-neutral-50 border-y border-neutral-100">
      <div className="max-w-[1200px] mx-auto px-6">
        <div className="text-center mb-20">
          <h2 className="font-heading font-black text-4xl sm:text-5xl md:text-[4rem] tracking-tighter text-black mb-6 leading-tight">
            A command center for
            <br className="hidden sm:block" />
            <span className="text-neutral-400">all your bookings.</span>
          </h2>
          <p className="text-xl text-neutral-500 font-medium max-w-2xl mx-auto">
            Track every chat, call, and appointment from one beautiful dashboard.
          </p>
        </div>

        {/* Browser mockup */}
        <div className="rounded-[2rem] border-4 border-white shadow-2xl overflow-hidden bg-white max-w-5xl mx-auto">
          {/* Chrome bar */}
          <div className="flex items-center gap-2 px-6 py-4 border-b border-neutral-100 bg-neutral-50/50">
            <div className="flex gap-2">
              <span className="w-3.5 h-3.5 rounded-full bg-neutral-300" />
              <span className="w-3.5 h-3.5 rounded-full bg-neutral-300" />
              <span className="w-3.5 h-3.5 rounded-full bg-neutral-300" />
            </div>
            <div className="flex-1 flex justify-center">
              <div className="bg-white rounded-lg px-6 py-1.5 text-xs font-bold text-neutral-400 border border-neutral-200">
                app.slotai.in/dashboard
              </div>
            </div>
          </div>

          {/* Dashboard content */}
          <div className="flex flex-col md:flex-row min-h-[500px] bg-white">
            {/* Sidebar */}
            <div className="w-64 border-r border-neutral-100 p-6 hidden md:flex flex-col gap-8">
              <div className="flex items-center gap-3 px-2">
                <div className="w-8 h-8 rounded-lg bg-black flex items-center justify-center">
                   <div className="w-3 h-3 bg-white rounded-sm" />
                </div>
                <span className="text-xl font-black tracking-tight text-black">SlotAI</span>
              </div>
              <div className="space-y-2">
                {[
                  { icon: BarChart3, label: "Overview", active: true },
                  { icon: CalendarDays, label: "Appointments" },
                  { icon: MessageSquare, label: "Chat History" },
                  { icon: Phone, label: "Call Logs" },
                  { icon: Users, label: "Settings" },
                ].map((item) => (
                  <div
                    key={item.label}
                    className={`flex items-center gap-3 rounded-xl px-4 py-3 font-bold transition-colors cursor-default ${
                      item.active 
                        ? "bg-black text-white shadow-lg shadow-black/10" 
                        : "text-neutral-500 hover:text-black hover:bg-neutral-50"
                    }`}
                  >
                    <item.icon className="w-5 h-5" />
                    {item.label}
                  </div>
                ))}
              </div>
            </div>

            {/* Main content */}
            <div className="flex-1 p-8 md:p-10 bg-neutral-50/30">
              <div className="flex items-center justify-between mb-8">
                <h3 className="text-3xl font-black tracking-tight text-black">Overview</h3>
                <div className="text-sm font-bold text-neutral-500 border-2 border-neutral-200 bg-white rounded-full px-5 py-2">Last 7 days</div>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
                {[
                  { label: "Bookings", value: "124", trend: "+23%", icon: CalendarDays },
                  { label: "Active Chats", value: "892", trend: "+18%", icon: MessageSquare },
                  { label: "AI Calls", value: "45", trend: "+45%", icon: Phone },
                  { label: "Revenue", value: "$12.4K", trend: "+30%", icon: TrendingUp },
                ].map((stat) => (
                  <div key={stat.label} className="rounded-2xl border-2 border-neutral-100 p-5 bg-white shadow-sm hover:border-black transition-colors group cursor-default">
                    <div className="flex items-center justify-between mb-4">
                      <div className="w-10 h-10 rounded-full bg-neutral-100 flex items-center justify-center group-hover:bg-black group-hover:text-white transition-colors">
                         <stat.icon className="w-5 h-5 text-current" />
                      </div>
                      <span className="flex items-center gap-1 text-sm font-bold text-black bg-neutral-100 px-2 py-1 rounded-md">
                        {stat.trend} <ArrowUpRight className="w-3 h-3" />
                      </span>
                    </div>
                    <p className="text-3xl font-black tracking-tight text-black">{stat.value}</p>
                    <p className="text-sm font-bold text-neutral-400 mt-1">{stat.label}</p>
                  </div>
                ))}
              </div>

              {/* Chart placeholder */}
              <div className="rounded-2xl border-2 border-neutral-100 p-6 bg-white shadow-sm">
                <p className="text-lg font-bold text-black tracking-tight mb-6">Booking Trend</p>
                <div className="flex items-end gap-3 h-40">
                  {[40, 65, 45, 80, 60, 90, 75].map((h, i) => (
                    <div key={i} className="flex-1 flex flex-col items-center gap-3 group/chart">
                      <div
                        className="w-full rounded-t-xl bg-neutral-100 group-hover/chart:bg-black transition-colors cursor-default"
                        style={{ height: `${h}%` }}
                      />
                      <span className="text-xs font-bold text-neutral-400 group-hover/chart:text-black uppercase tracking-widest transition-colors">
                        {["M", "T", "W", "T", "F", "S", "S"][i]}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
