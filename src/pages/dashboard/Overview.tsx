import { CalendarDays, MessageSquare, Phone, AlertTriangle, ArrowUp, ArrowDown } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, Area, AreaChart, PieChart, Pie, Cell } from "recharts";

const stats = [
  { label: "Bookings", value: "127", sub: "this month", trend: "↑ 23% vs last mo", trendUp: true, icon: CalendarDays },
  { label: "Chats Today", value: "34", sub: "AI handled all", trend: "↑ 8 vs yesterday", trendUp: true, icon: MessageSquare },
  { label: "Calls Today", value: "12", sub: "AI handled all", trend: "↑ 3 vs yesterday", trendUp: true, icon: Phone },
  { label: "Unanswered", value: "3", sub: "need attention", trend: null, trendUp: false, icon: AlertTriangle, accent: true },
];

const chartData = Array.from({ length: 30 }, (_, i) => ({
  day: `${i + 1}`,
  bookings: Math.floor(Math.random() * 8) + 2,
}));

const sourceData = [
  { name: "Chat Widget", value: 68, color: "hsl(217, 91%, 60%)" },
  { name: "Voice Call", value: 24, color: "hsl(0, 0%, 4%)" },
  { name: "Manual", value: 8, color: "hsl(40, 13%, 90%)" },
];

const recentBookings = [
  { customer: "Rahul S.", service: "Haircut", date: "Today 3pm", source: "💬 Chat", status: "Confirmed" },
  { customer: "Priya M.", service: "Hair Color", date: "Today 5pm", source: "📞 Call", status: "Confirmed" },
  { customer: "Amit K.", service: "Facial", date: "Tomorrow", source: "💬 Chat", status: "Confirmed" },
];

const unanswered = [
  { q: "Do you offer home service?", count: 2 },
  { q: "Can I pay by UPI?", count: 1 },
  { q: "Do you have parking?", count: 1 },
];

export default function Overview() {
  return (
    <div className="space-y-6">
      {/* Stat cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((s) => (
          <Card key={s.label} className={`rounded-2xl ${s.accent ? "border-l-4 border-l-[hsl(var(--amber))]" : ""}`}>
            <CardContent className="p-5">
              <div className="flex items-center gap-2 text-muted-foreground mb-3">
                <s.icon className="h-4 w-4" />
                <span className="text-sm">{s.label}</span>
              </div>
              <p className="text-4xl font-heading text-foreground">{s.value}</p>
              <p className="text-xs text-muted-foreground mt-1">{s.sub}</p>
              {s.trend && (
                <span className={`inline-flex items-center gap-1 text-xs mt-2 px-2 py-0.5 rounded-full ${
                  s.trendUp ? "bg-green/10 text-green" : "bg-destructive/10 text-destructive"
                }`}>
                  {s.trendUp ? <ArrowUp className="h-3 w-3" /> : <ArrowDown className="h-3 w-3" />}
                  {s.trend}
                </span>
              )}
              {s.accent && (
                <Button variant="link" size="sm" className="p-0 h-auto mt-2 text-xs text-[hsl(var(--amber))]">Review →</Button>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
        <Card className="lg:col-span-3 rounded-2xl">
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-body">Bookings — Last 30 days</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData}>
                  <defs>
                    <linearGradient id="bookGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="hsl(217,91%,60%)" stopOpacity={0.2} />
                      <stop offset="100%" stopColor="hsl(217,91%,60%)" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="day" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
                  <Tooltip />
                  <Area type="monotone" dataKey="bookings" stroke="hsl(217,91%,60%)" fill="url(#bookGrad)" strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card className="lg:col-span-2 rounded-2xl">
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-body">Source Breakdown</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col items-center">
            <div className="h-48 w-48">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={sourceData} cx="50%" cy="50%" innerRadius={50} outerRadius={75} dataKey="value" paddingAngle={2}>
                    {sourceData.map((s, i) => <Cell key={i} fill={s.color} />)}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="flex flex-col gap-2 mt-2">
              {sourceData.map(s => (
                <div key={s.name} className="flex items-center gap-2 text-sm">
                  <span className="h-2.5 w-2.5 rounded-full" style={{ background: s.color }} />
                  <span className="text-muted-foreground">{s.name}</span>
                  <span className="font-medium text-foreground ml-auto">{s.value}%</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tables */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card className="rounded-2xl">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-base font-body">Recent Bookings</CardTitle>
            <Button variant="link" size="sm" className="text-xs">View all →</Button>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead><tr className="text-muted-foreground border-b">
                  <th className="text-left py-2 font-medium">Customer</th>
                  <th className="text-left py-2 font-medium">Service</th>
                  <th className="text-left py-2 font-medium">Date</th>
                  <th className="text-left py-2 font-medium">Source</th>
                </tr></thead>
                <tbody>
                  {recentBookings.map((b, i) => (
                    <tr key={i} className="border-b last:border-0">
                      <td className="py-2.5">{b.customer}</td>
                      <td className="py-2.5">{b.service}</td>
                      <td className="py-2.5 text-muted-foreground">{b.date}</td>
                      <td className="py-2.5">{b.source}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-2xl">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-base font-body">AI Couldn't Answer</CardTitle>
            <Button variant="link" size="sm" className="text-xs">Add to AI →</Button>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {unanswered.map((u, i) => (
                <div key={i} className="flex items-center justify-between py-2 border-b last:border-0">
                  <p className="text-sm">"{u.q}"</p>
                  <span className="text-xs text-muted-foreground whitespace-nowrap ml-4">{u.count} times asked</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick actions */}
      <div className="flex flex-wrap gap-3">
        <Button variant="outline" size="sm" className="rounded-xl">+ Add Manual Booking</Button>
        <Button variant="outline" size="sm" className="rounded-xl">Retrain AI</Button>
        <Button variant="outline" size="sm" className="rounded-xl">Copy Embed Code</Button>
        <Button variant="outline" size="sm" className="rounded-xl">Test Voice Agent</Button>
      </div>
    </div>
  );
}
