import { useScrollFadeIn } from "@/hooks/use-scroll-fade";
import { CalendarDays, MessageSquare, Settings, BarChart3, TrendingUp, Phone } from "lucide-react";

export default function DashboardPreview() {
  const ref = useScrollFadeIn();

  return (
    <section ref={ref} className="fade-in-section py-24 md:py-32">
      <div className="max-w-5xl mx-auto px-6">
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 rounded-full px-4 py-1.5 mb-6 bg-card border border-border/60 text-xs text-muted-foreground font-medium">
            Dashboard
          </div>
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
        <div className="rounded-3xl border border-border/50 overflow-hidden bg-card shadow-[0_32px_80px_-16px_hsl(var(--foreground)/0.08)]">
          {/* Chrome bar */}
          <div className="flex items-center gap-2 px-5 py-3.5 bg-muted/20 border-b border-border/30">
            <div className="flex gap-2">
              <span className="w-3 h-3 rounded-full bg-destructive/20" />
              <span className="w-3 h-3 rounded-full bg-amber/20" />
              <span className="w-3 h-3 rounded-full bg-green/20" />
            </div>
            <div className="flex-1 flex justify-center">
              <div className="bg-background rounded-lg px-5 py-1.5 text-[11px] text-muted-foreground/50 border border-border/30 font-mono">
                app.slotai.in/dashboard
              </div>
            </div>
            <div className="w-16" />
          </div>

          {/* Dashboard content */}
          <div className="flex min-h-[380px]">
            {/* Sidebar */}
            <div className="w-48 bg-foreground text-background p-4 hidden sm:block">
              <div className="flex items-center gap-2 mb-8 px-2">
                <div className="w-6 h-6 rounded-lg bg-background/10" />
                <span className="text-xs font-semibold">SlotAI</span>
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
                    className={`flex items-center gap-2 rounded-xl px-3 py-2.5 text-xs transition-colors ${
                      item.active ? "bg-background/8 text-background" : "text-background/30 hover:text-background/50"
                    }`}
                  >
                    <item.icon className="w-3.5 h-3.5" />
                    {item.label}
                  </div>
                ))}
              </div>
            </div>

            {/* Main content */}
            <div className="flex-1 p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-sm font-semibold">Overview</h3>
                <div className="text-[10px] text-muted-foreground/50 border border-border/40 rounded-xl px-3 py-1.5">Last 7 days</div>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
                {[
                  { label: "Today's Bookings", value: "12", trend: "+23%", icon: CalendarDays },
                  { label: "Active Chats", value: "47", trend: "+18%", icon: MessageSquare },
                  { label: "Calls Handled", value: "8", trend: "+45%", icon: Phone },
                  { label: "Revenue", value: "₹24.5K", trend: "+30%", icon: TrendingUp },
                ].map((stat) => (
                  <div key={stat.label} className="rounded-2xl border border-border/40 p-4 bg-card">
                    <div className="flex items-center justify-between mb-2.5">
                      <stat.icon className="w-4 h-4 text-muted-foreground/30" />
                      <span className="text-[10px] text-green font-medium bg-green/8 px-2 py-0.5 rounded-full">{stat.trend}</span>
                    </div>
                    <p className="text-xl font-semibold">{stat.value}</p>
                    <p className="text-[10px] text-muted-foreground/40 mt-0.5">{stat.label}</p>
                  </div>
                ))}
              </div>

              {/* Chart */}
              <div className="rounded-2xl border border-border/40 p-5">
                <p className="text-xs font-medium mb-4">Booking Trend</p>
                <div className="flex items-end gap-2.5 h-24">
                  {[40, 65, 45, 80, 60, 90, 75].map((h, i) => (
                    <div key={i} className="flex-1 flex flex-col items-center gap-1.5">
                      <div className="w-full rounded-lg bg-foreground/5 hover:bg-foreground/10 transition-colors" style={{ height: `${h}%` }} />
                      <span className="text-[9px] text-muted-foreground/30">{["M", "T", "W", "T", "F", "S", "S"][i]}</span>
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
