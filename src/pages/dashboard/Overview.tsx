import { useEffect, useState } from "react";
import { CalendarDays, MessageSquare, Phone, AlertTriangle, ArrowUp, ArrowDown } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ResponsiveContainer, Area, AreaChart, XAxis, YAxis, Tooltip, PieChart, Pie, Cell } from "recharts";
import { supabase } from "@/integrations/supabase/client";
import { useBusiness } from "@/hooks/use-business";
import { format, subDays, startOfToday } from "date-fns";

export default function Overview() {
  const { business } = useBusiness();
  const [bookingsCount, setBookingsCount] = useState(0);
  const [chatsToday, setChatsToday] = useState(0);
  const [callsToday, setCallsToday] = useState(0);
  const [recentBookings, setRecentBookings] = useState<any[]>([]);
  const [chartData, setChartData] = useState<any[]>([]);
  const [sourceData, setSourceData] = useState<any[]>([]);

  useEffect(() => {
    if (!business) return;
    const today = format(new Date(), "yyyy-MM-dd");
    const thirtyDaysAgo = format(subDays(new Date(), 30), "yyyy-MM-dd");

    const fetchAll = async () => {
      // Bookings this month
      const firstOfMonth = format(startOfDay(new Date(new Date().getFullYear(), new Date().getMonth(), 1)), "yyyy-MM-dd");
      const { count: bCount } = await supabase
        .from("appointments")
        .select("*", { count: "exact", head: true })
        .eq("business_id", business.id)
        .gte("appointment_date", firstOfMonth);
      setBookingsCount(bCount || 0);

      // Chats today (conversations)
      const { count: cCount } = await supabase
        .from("conversations")
        .select("*", { count: "exact", head: true })
        .in("chatbot_id", (await supabase.from("chatbots").select("id").eq("business_id", business.id)).data?.map(c => c.id) || [])
        .gte("created_at", today + "T00:00:00");
      setChatsToday(cCount || 0);

      // Calls today
      const { count: callCount } = await supabase
        .from("call_logs")
        .select("*", { count: "exact", head: true })
        .eq("business_id", business.id)
        .gte("created_at", today + "T00:00:00");
      setCallsToday(callCount || 0);

      // Recent bookings
      const { data: recent } = await supabase
        .from("appointments")
        .select("*")
        .eq("business_id", business.id)
        .order("created_at", { ascending: false })
        .limit(5);
      setRecentBookings(recent || []);

      // Chart data - bookings per day last 30 days
      const { data: bookingsPerDay } = await supabase.rpc("get_bookings_per_day", {
        business_id_param: business.id,
        from_date: thirtyDaysAgo,
        to_date: today,
      });

      const dayMap: Record<string, number> = {};
      (bookingsPerDay || []).forEach((d: any) => { dayMap[d.booking_date] = d.count; });
      const chart = [];
      for (let i = 29; i >= 0; i--) {
        const date = format(subDays(new Date(), i), "yyyy-MM-dd");
        chart.push({ day: format(subDays(new Date(), i), "d"), bookings: dayMap[date] || 0 });
      }
      setChartData(chart);

      // Source breakdown
      const { data: allAppts } = await supabase
        .from("appointments")
        .select("source")
        .eq("business_id", business.id)
        .gte("appointment_date", firstOfMonth);
      
      const sources: Record<string, number> = { "Chat Widget": 0, "Voice Call": 0, "Manual": 0 };
      (allAppts || []).forEach((a: any) => {
        if (a.source === "voice" || a.source === "call") sources["Voice Call"]++;
        else if (a.source === "chat" || a.source === "widget") sources["Chat Widget"]++;
        else sources["Manual"]++;
      });
      const total = Object.values(sources).reduce((a, b) => a + b, 0) || 1;
      setSourceData([
        { name: "Chat Widget", value: Math.round((sources["Chat Widget"] / total) * 100), color: "hsl(217, 91%, 60%)" },
        { name: "Voice Call", value: Math.round((sources["Voice Call"] / total) * 100), color: "hsl(0, 0%, 4%)" },
        { name: "Manual", value: Math.round((sources["Manual"] / total) * 100), color: "hsl(40, 13%, 90%)" },
      ]);
    };

    fetchAll();
  }, [business]);

  const stats = [
    { label: "Bookings", value: String(bookingsCount), sub: "this month", icon: CalendarDays },
    { label: "Chats Today", value: String(chatsToday), sub: "conversations", icon: MessageSquare },
    { label: "Calls Today", value: String(callsToday), sub: "AI handled", icon: Phone },
  ];

  return (
    <div className="space-y-6">
      {/* Stat cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {stats.map((s) => (
          <Card key={s.label} className="rounded-2xl">
            <CardContent className="p-5">
              <div className="flex items-center gap-2 text-muted-foreground mb-3">
                <s.icon className="h-4 w-4" />
                <span className="text-sm">{s.label}</span>
              </div>
              <p className="text-4xl font-heading text-foreground">{s.value}</p>
              <p className="text-xs text-muted-foreground mt-1">{s.sub}</p>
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

      {/* Recent Bookings */}
      <Card className="rounded-2xl">
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-base font-body">Recent Bookings</CardTitle>
        </CardHeader>
        <CardContent>
          {recentBookings.length === 0 ? (
            <p className="text-sm text-muted-foreground py-4 text-center">No bookings yet. Your AI agent will start taking bookings once embedded on your website.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead><tr className="text-muted-foreground border-b">
                  <th className="text-left py-2 font-medium">Customer</th>
                  <th className="text-left py-2 font-medium">Service</th>
                  <th className="text-left py-2 font-medium">Date</th>
                  <th className="text-left py-2 font-medium">Source</th>
                  <th className="text-left py-2 font-medium">Status</th>
                </tr></thead>
                <tbody>
                  {recentBookings.map((b: any) => (
                    <tr key={b.id} className="border-b last:border-0">
                      <td className="py-2.5">{b.customer_name}</td>
                      <td className="py-2.5">{b.service_name || "—"}</td>
                      <td className="py-2.5 text-muted-foreground">{b.appointment_date} {b.appointment_time}</td>
                      <td className="py-2.5">{b.source === "chat" ? "💬 Chat" : b.source === "voice" ? "📞 Call" : "📝 Manual"}</td>
                      <td className="py-2.5">
                        <span className={`text-xs px-2 py-0.5 rounded-full ${b.status === "confirmed" ? "bg-green/10 text-green" : "bg-muted text-muted-foreground"}`}>
                          {b.status || "pending"}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
