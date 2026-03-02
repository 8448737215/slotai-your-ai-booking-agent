import { useScrollFadeIn } from "@/hooks/use-scroll-fade";
import { CalendarDays, MessageSquare, Settings, BarChart3 } from "lucide-react";

export default function DashboardPreview() {
  const ref = useScrollFadeIn();

  return (
    <section ref={ref} className="fade-in-section py-20 md:py-28 bg-muted">
      <div className="max-w-5xl mx-auto px-6">
        <h2 className="font-heading text-3xl sm:text-4xl md:text-5xl text-center mb-14">
          A command center for your bookings.
        </h2>

        {/* Browser mockup */}
        <div className="rounded-xl border border-border shadow-sm overflow-hidden bg-card">
          {/* Chrome bar */}
          <div className="flex items-center gap-2 px-4 py-3 bg-muted border-b border-border">
            <div className="flex gap-1.5">
              <span className="w-3 h-3 rounded-full bg-destructive/50" />
              <span className="w-3 h-3 rounded-full bg-yellow-500/50" />
              <span className="w-3 h-3 rounded-full bg-green/50" />
            </div>
            <div className="flex-1 flex justify-center">
              <div className="bg-background rounded-md px-4 py-1 text-xs text-muted-foreground border border-border">
                app.slotai.in/dashboard
              </div>
            </div>
          </div>

          {/* Dashboard content */}
          <div className="flex min-h-[350px]">
            {/* Sidebar */}
            <div className="w-48 border-r border-border bg-muted/50 p-4 hidden sm:block">
              <div className="space-y-1">
                {[
                  { icon: BarChart3, label: "Overview", active: true },
                  { icon: CalendarDays, label: "Bookings" },
                  { icon: MessageSquare, label: "Conversations" },
                  { icon: Settings, label: "Settings" },
                ].map((item) => (
                  <div
                    key={item.label}
                    className={`flex items-center gap-2 rounded-lg px-3 py-2 text-sm ${
                      item.active ? "bg-primary text-primary-foreground" : "text-muted-foreground"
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
              <h3 className="text-lg font-semibold mb-4">Overview</h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                {[
                  { label: "Today's Bookings", value: "12" },
                  { label: "Chats", value: "47" },
                  { label: "Calls", value: "8" },
                  { label: "Revenue", value: "₹24,500" },
                ].map((stat) => (
                  <div key={stat.label} className="rounded-lg border border-border p-3">
                    <p className="text-xs text-muted-foreground mb-1">{stat.label}</p>
                    <p className="text-xl font-semibold">{stat.value}</p>
                  </div>
                ))}
              </div>
              {/* Chart placeholder */}
              <div className="rounded-lg border border-border h-32 flex items-center justify-center">
                <p className="text-sm text-muted-foreground">📊 Booking trend — Last 7 days</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
