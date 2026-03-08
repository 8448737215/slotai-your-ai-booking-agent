import { useScrollFadeIn } from "@/hooks/use-scroll-fade";
import { CalendarDays, MessageSquare, Settings, BarChart3, TrendingUp, Phone } from "lucide-react";

export default function DashboardPreview() {
  const ref = useScrollFadeIn();

  return (
    <section ref={ref} className="fade-in-section py-24 md:py-32 bg-muted/30 relative">
      <div className="absolute inset-0 dot-grid opacity-15 pointer-events-none" />

      <div className="max-w-5xl mx-auto px-6 relative">
        <div className="text-center mb-16">
          <p className="text-[11px] uppercase tracking-[0.15em] text-muted-foreground/60 mb-4 font-medium">Dashboard</p>
          <h2 className="font-heading text-3xl sm:text-4xl md:text-5xl mb-4">
            Your command center for
            <br className="hidden sm:block" />
            <span className="italic">every interaction.</span>
          </h2>
          <p className="text-muted-foreground text-base max-w-lg mx-auto">
            Track chats, calls, and bookings from one beautiful dashboard.
          </p>
        </div>

        {/* Browser mockup */}
        <div className="rounded-2xl border border-border/60 overflow-hidden bg-card shadow-[0_24px_80px_-12px_hsl(var(--foreground)/0.06)]">
          {/* Chrome bar */}
          <div className="flex items-center gap-2 px-4 py-3 bg-muted/30 border-b border-border/50">
            <div className="flex gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-foreground/10" />
              <span className="w-2.5 h-2.5 rounded-full bg-foreground/10" />
              <span className="w-2.5 h-2.5 rounded-full bg-foreground/10" />
            </div>
            <div className="flex-1 flex justify-center">
              <div className="bg-background/80 rounded-md px-4 py-1 text-[11px] text-muted-foreground/60 border border-border/50 font-mono">
                app.slotai.in/dashboard
              </div>
            </div>
          </div>

          {/* Dashboard content */}
          <div className="flex min-h-[380px]">
            {/* Sidebar */}
            <div className="w-48 bg-foreground text-background p-4 hidden sm:block">
              <div className="flex items-center gap-2 mb-8 px-2">
                <div className="w-5 h-5 rounded bg-background/10" />
                <span className="text-xs font-medium">SlotAI</span>
              </div>
              <div className="space-y-0.5">
                {[
                  { icon: BarChart3, label: "Overview", active: true },
                  { icon: CalendarDays, label: "Appointments" },
                  { icon: MessageSquare, label: "Chat History" },
                  { icon: Phone, label: "Call Logs" },
                  { icon: Settings, label: "Settings" },
                ].map((item) => (
                  <div
                    key={item.label}
                    className={`flex items-center gap-2 rounded-lg px-2.5 py-2 text-xs transition-colors ${
                      item.active
                        ? "bg-background/8 text-background"
                        : "text-background/30 hover:text-background/50"
                    }`}
                  >
                    <item.icon className="w-3.5 h-3.5" />
                    {item.label}
                  </div>
                ))}
              </div>
            </div>

            {/* Main content */}
            <div className="flex-1 p-5">
              <div className="flex items-center justify-between mb-5">
                <h3 className="text-sm font-semibold">Overview</h3>
                <div className="text-[10px] text-muted-foreground/60 border border-border/50 rounded-lg px-2.5 py-1">Last 7 days</div>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-5">
                {[
                  { label: "Today's Bookings", value: "12", trend: "+23%", icon: CalendarDays },
                  { label: "Active Chats", value: "47", trend: "+18%", icon: MessageSquare },
                  { label: "Calls Handled", value: "8", trend: "+45%", icon: Phone },
                  { label: "Revenue", value: "₹24.5K", trend: "+30%", icon: TrendingUp },
                ].map((stat) => (
                  <div key={stat.label} className="rounded-xl border border-border/50 p-3.5 bg-card">
                    <div className="flex items-center justify-between mb-2">
                      <stat.icon className="w-3.5 h-3.5 text-muted-foreground/40" />
                      <span className="text-[10px] text-green font-medium bg-green/6 px-1.5 py-0.5 rounded-full">{stat.trend}</span>
                    </div>
                    <p className="text-xl font-semibold">{stat.value}</p>
                    <p className="text-[10px] text-muted-foreground/50 mt-0.5">{stat.label}</p>
                  </div>
                ))}
              </div>

              {/* Chart */}
              <div className="rounded-xl border border-border/50 p-4">
                <p className="text-xs font-medium mb-3">Booking Trend</p>
                <div className="flex items-end gap-2 h-24">
                  {[40, 65, 45, 80, 60, 90, 75].map((h, i) => (
                    <div key={i} className="flex-1 flex flex-col items-center gap-1">
                      <div
                        className="w-full rounded-sm bg-foreground/6 hover:bg-foreground/12 transition-colors duration-300"
                        style={{ height: `${h}%` }}
                      />
                      <span className="text-[9px] text-muted-foreground/40">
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
