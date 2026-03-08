import { useScrollFadeIn } from "@/hooks/use-scroll-fade";
import { CalendarDays, MessageSquare, Settings, BarChart3, TrendingUp, Users, Phone } from "lucide-react";

export default function DashboardPreview() {
  const ref = useScrollFadeIn();

  return (
    <section ref={ref} className="fade-in-section py-20 md:py-28 bg-muted">
      <div className="max-w-6xl mx-auto px-6">
        <div className="text-center mb-14">
          <p className="text-sm uppercase tracking-widest text-muted-foreground mb-3 font-medium">Dashboard</p>
          <h2 className="font-heading text-3xl sm:text-4xl md:text-5xl mb-4">
            A command center for
            <br className="hidden sm:block" />
            <span className="italic">all your bookings.</span>
          </h2>
          <p className="text-muted-foreground text-lg max-w-xl mx-auto">
            Track every chat, call, and appointment from one beautiful dashboard.
          </p>
        </div>

        {/* Browser mockup */}
        <div className="rounded-2xl border border-border shadow-lg overflow-hidden bg-card">
          {/* Chrome bar */}
          <div className="flex items-center gap-2 px-4 py-3 bg-muted/60 border-b border-border">
            <div className="flex gap-1.5">
              <span className="w-3 h-3 rounded-full bg-destructive/40" />
              <span className="w-3 h-3 rounded-full bg-amber/40" />
              <span className="w-3 h-3 rounded-full bg-green/40" />
            </div>
            <div className="flex-1 flex justify-center">
              <div className="bg-background rounded-md px-4 py-1 text-xs text-muted-foreground border border-border font-mono">
                app.slotai.in/dashboard
              </div>
            </div>
          </div>

          {/* Dashboard content */}
          <div className="flex min-h-[400px]">
            {/* Sidebar */}
            <div className="w-52 bg-surface-dark text-surface-dark-foreground p-4 hidden sm:block">
              <div className="flex items-center gap-2 mb-6 px-2">
                <div className="w-6 h-6 rounded bg-surface-dark-foreground/20" />
                <span className="text-sm font-medium">SlotAI</span>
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
                    className={`flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm ${
                      item.active 
                        ? "bg-surface-dark-foreground/10 text-surface-dark-foreground border-l-2 border-surface-dark-foreground" 
                        : "text-surface-dark-foreground/50 hover:text-surface-dark-foreground/70"
                    }`}
                  >
                    <item.icon className="w-4 h-4" />
                    {item.label}
                  </div>
                ))}
              </div>
            </div>

            {/* Main content */}
            <div className="flex-1 p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-semibold">Overview</h3>
                <div className="text-xs text-muted-foreground border border-border rounded-lg px-3 py-1.5">Last 7 days</div>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                {[
                  { label: "Today's Bookings", value: "12", trend: "+23%", icon: CalendarDays },
                  { label: "Active Chats", value: "47", trend: "+18%", icon: MessageSquare },
                  { label: "Calls Handled", value: "8", trend: "+45%", icon: Phone },
                  { label: "Revenue", value: "₹24.5K", trend: "+30%", icon: TrendingUp },
                ].map((stat) => (
                  <div key={stat.label} className="rounded-xl border border-border p-4 bg-card">
                    <div className="flex items-center justify-between mb-2">
                      <stat.icon className="w-4 h-4 text-muted-foreground" />
                      <span className="text-xs text-green font-medium">{stat.trend}</span>
                    </div>
                    <p className="text-2xl font-semibold">{stat.value}</p>
                    <p className="text-xs text-muted-foreground mt-1">{stat.label}</p>
                  </div>
                ))}
              </div>

              {/* Chart placeholder */}
              <div className="rounded-xl border border-border p-4">
                <p className="text-sm font-medium mb-3">Booking Trend</p>
                <div className="flex items-end gap-2 h-24">
                  {[40, 65, 45, 80, 60, 90, 75].map((h, i) => (
                    <div key={i} className="flex-1 flex flex-col items-center gap-1">
                      <div
                        className="w-full rounded-t bg-primary/15 hover:bg-primary/25 transition-colors"
                        style={{ height: `${h}%` }}
                      />
                      <span className="text-[10px] text-muted-foreground">
                        {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"][i]}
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
