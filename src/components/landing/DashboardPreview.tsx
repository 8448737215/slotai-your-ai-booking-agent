import { useScrollFadeIn } from "@/hooks/use-scroll-fade";
import { CalendarDays, MessageSquare, Settings, BarChart3, TrendingUp, Phone } from "lucide-react";

export default function DashboardPreview() {
  const ref = useScrollFadeIn();

  return (
    <section ref={ref} className="fade-in-section py-24 md:py-32 bg-muted/50">
      <div className="max-w-6xl mx-auto px-6">
        <div className="text-center mb-16">
          <p className="text-sm uppercase tracking-widest text-muted-foreground mb-3 font-medium">Dashboard</p>
          <h2 className="font-heading text-3xl sm:text-4xl md:text-5xl mb-4">
            Your command center for
            <br className="hidden sm:block" />
            <span className="italic">every interaction.</span>
          </h2>
          <p className="text-muted-foreground text-lg max-w-xl mx-auto">
            Track chats, calls, and bookings from one beautiful dashboard.
          </p>
        </div>

        {/* Browser mockup */}
        <div className="rounded-2xl border border-border shadow-2xl shadow-foreground/[0.06] overflow-hidden bg-card">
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
          <div className="flex min-h-[420px]">
            {/* Sidebar */}
            <div className="w-52 bg-foreground text-background p-4 hidden sm:block">
              <div className="flex items-center gap-2 mb-8 px-2">
                <div className="w-6 h-6 rounded bg-background/15" />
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
                    className={`flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm transition-colors ${
                      item.active
                        ? "bg-background/10 text-background"
                        : "text-background/40 hover:text-background/60"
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
                      <span className="text-xs text-green font-medium bg-green/8 px-2 py-0.5 rounded-full">{stat.trend}</span>
                    </div>
                    <p className="text-2xl font-semibold">{stat.value}</p>
                    <p className="text-xs text-muted-foreground mt-1">{stat.label}</p>
                  </div>
                ))}
              </div>

              {/* Chart */}
              <div className="rounded-xl border border-border p-5">
                <p className="text-sm font-medium mb-4">Booking Trend</p>
                <div className="flex items-end gap-2.5 h-28">
                  {[40, 65, 45, 80, 60, 90, 75].map((h, i) => (
                    <div key={i} className="flex-1 flex flex-col items-center gap-1.5">
                      <div
                        className="w-full rounded-md bg-foreground/8 hover:bg-foreground/15 transition-colors"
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
