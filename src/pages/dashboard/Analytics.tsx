import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, PieChart, Pie, Cell, Legend } from "recharts";
import { supabase } from "@/integrations/supabase/client";
import { useBusiness } from "@/hooks/use-business";
import { format, subDays, startOfToday } from "date-fns";
import { Loader2 } from "lucide-react";

export default function Analytics() {
  const { business, chatbot } = useBusiness();
  const [loading, setLoading] = useState(true);
  const [kpis, setKpis] = useState([
    { label: "Total Chats", value: "0" },
    { label: "Booking Rate", value: "0%" },
    { label: "Calls Handled", value: "0" },
    { label: "Questions Answered", value: "—" },
  ]);
  const [barData, setBarData] = useState<any[]>([]);
  const [sourceData, setSourceData] = useState<any[]>([]);
  const [topQuestions, setTopQuestions] = useState<any[]>([]);
  const [heatmapData, setHeatmapData] = useState<any[]>([]);

  useEffect(() => {
    if (!business) return;

    const fetchAnalytics = async () => {
      setLoading(true);
      const today = format(new Date(), "yyyy-MM-dd");
      const fourteenDaysAgo = format(subDays(new Date(), 14), "yyyy-MM-dd");
      const thirtyDaysAgo = format(subDays(new Date(), 30), "yyyy-MM-dd");

      // Get chatbot IDs for this business
      const { data: chatbots } = await supabase
        .from("chatbots")
        .select("id")
        .eq("business_id", business.id);
      const chatbotIds = chatbots?.map(c => c.id) || [];

      // 1. Total Chats (last 30 days)
      let totalChats = 0;
      if (chatbotIds.length > 0) {
        const { count } = await supabase
          .from("conversations")
          .select("*", { count: "exact", head: true })
          .in("chatbot_id", chatbotIds)
          .gte("created_at", thirtyDaysAgo + "T00:00:00");
        totalChats = count || 0;
      }

      // 2. Bookings & Booking Rate (last 30 days)
      const { data: appointments, count: totalAppointments } = await supabase
        .from("appointments")
        .select("*", { count: "exact" })
        .eq("business_id", business.id)
        .gte("created_at", thirtyDaysAgo + "T00:00:00");
      
      const bookingRate = totalChats > 0 ? Math.round(((totalAppointments || 0) / totalChats) * 100) : 0;

      // 3. Calls handled (last 30 days)
      const { count: callsCount } = await supabase
        .from("call_logs")
        .select("*", { count: "exact", head: true })
        .eq("business_id", business.id)
        .gte("created_at", thirtyDaysAgo + "T00:00:00");

      setKpis([
        { label: "Total Chats", value: String(totalChats) },
        { label: "Booking Rate", value: `${bookingRate}%` },
        { label: "Calls Handled", value: String(callsCount || 0) },
        { label: "Total Bookings", value: String(totalAppointments || 0) },
      ]);

      // 4. Bar chart data - last 14 days
      const { data: bookingsPerDay } = await supabase.rpc("get_bookings_per_day", {
        business_id_param: business.id,
        from_date: fourteenDaysAgo,
        to_date: today,
      });

      // Get chats per day
      let chatsByDay: Record<string, number> = {};
      if (chatbotIds.length > 0) {
        const { data: convos } = await supabase
          .from("conversations")
          .select("created_at")
          .in("chatbot_id", chatbotIds)
          .gte("created_at", fourteenDaysAgo + "T00:00:00");
        
        (convos || []).forEach((c: any) => {
          const day = c.created_at?.split("T")[0];
          if (day) chatsByDay[day] = (chatsByDay[day] || 0) + 1;
        });
      }

      const bookingsMap: Record<string, number> = {};
      (bookingsPerDay || []).forEach((d: any) => { bookingsMap[d.booking_date] = d.count; });

      const chartData = [];
      for (let i = 13; i >= 0; i--) {
        const date = format(subDays(new Date(), i), "yyyy-MM-dd");
        const dayLabel = format(subDays(new Date(), i), "d/M");
        chartData.push({
          day: dayLabel,
          bookings: bookingsMap[date] || 0,
          chats: chatsByDay[date] || 0,
        });
      }
      setBarData(chartData);

      // 5. Source breakdown (pie chart)
      const sources: Record<string, number> = { "Chat Widget": 0, "Voice Calls": 0, "Manual": 0 };
      (appointments || []).forEach((a: any) => {
        if (a.source === "voice" || a.source === "call") sources["Voice Calls"]++;
        else if (a.source === "chat" || a.source === "widget") sources["Chat Widget"]++;
        else sources["Manual"]++;
      });
      const total = Object.values(sources).reduce((a, b) => a + b, 0) || 1;
      setSourceData([
        { name: "Chat Widget", value: Math.round((sources["Chat Widget"] / total) * 100), color: "hsl(217, 91%, 60%)" },
        { name: "Voice Calls", value: Math.round((sources["Voice Calls"] / total) * 100), color: "hsl(0, 0%, 4%)" },
        { name: "Manual", value: Math.round((sources["Manual"] / total) * 100), color: "hsl(40, 13%, 90%)" },
      ]);

      // 6. Top questions - from recent messages
      if (chatbotIds.length > 0) {
        const { data: convIds } = await supabase
          .from("conversations")
          .select("id")
          .in("chatbot_id", chatbotIds)
          .gte("created_at", thirtyDaysAgo + "T00:00:00")
          .limit(200);

        if (convIds && convIds.length > 0) {
          const { data: messages } = await supabase
            .from("messages")
            .select("content")
            .in("conversation_id", convIds.map(c => c.id))
            .eq("role", "user")
            .limit(500);

          // Simple frequency analysis of common questions
          const questionKeywords: Record<string, { q: string; count: number; answered: boolean }> = {
            "price": { q: "What are your prices?", count: 0, answered: true },
            "cost": { q: "What are your prices?", count: 0, answered: true },
            "hour": { q: "What are your working hours?", count: 0, answered: true },
            "timing": { q: "What are your working hours?", count: 0, answered: true },
            "location": { q: "Where are you located?", count: 0, answered: true },
            "address": { q: "Where are you located?", count: 0, answered: true },
            "book": { q: "How do I book an appointment?", count: 0, answered: true },
            "appointment": { q: "How do I book an appointment?", count: 0, answered: true },
            "cancel": { q: "How do I cancel my appointment?", count: 0, answered: true },
            "service": { q: "What services do you offer?", count: 0, answered: true },
          };

          const counts: Record<string, number> = {};
          (messages || []).forEach((m: any) => {
            const content = (m.content || "").toLowerCase();
            Object.keys(questionKeywords).forEach(kw => {
              if (content.includes(kw)) {
                const q = questionKeywords[kw].q;
                counts[q] = (counts[q] || 0) + 1;
              }
            });
          });

          const topQ = Object.entries(counts)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 5)
            .map(([q, count]) => ({ q, count, answered: true }));

          setTopQuestions(topQ.length > 0 ? topQ : [
            { q: "No questions analyzed yet", count: 0, answered: true }
          ]);
        } else {
          setTopQuestions([]);
        }
      }

      // 7. Heatmap - appointments by day/hour
      const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
      const hours = ["10am", "11am", "12pm", "1pm", "2pm", "3pm", "4pm", "5pm", "6pm"];
      
      // Get appointment distribution
      const hourCounts: Record<string, Record<number, number>> = {};
      hours.forEach(h => { hourCounts[h] = { 0: 0, 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0 }; });

      (appointments || []).forEach((a: any) => {
        if (a.appointment_time && a.appointment_date) {
          const hourNum = parseInt(a.appointment_time.split(":")[0]);
          const dayOfWeek = new Date(a.appointment_date).getDay();
          const hourLabel = hourNum <= 12 ? `${hourNum}${hourNum === 12 ? "pm" : "am"}` : `${hourNum - 12}pm`;
          if (hourCounts[hourLabel]) {
            hourCounts[hourLabel][dayOfWeek] = (hourCounts[hourLabel][dayOfWeek] || 0) + 1;
          }
        }
      });

      const heatmap = hours.map(h => ({
        hour: h,
        values: [1, 2, 3, 4, 5, 6, 0].map(d => hourCounts[h]?.[d] || 0), // Mon-Sun
      }));
      setHeatmapData(heatmap);

      setLoading(false);
    };

    fetchAnalytics();
  }, [business]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-heading">Analytics</h2>
        <Button variant="outline" size="sm" className="rounded-xl">Last 30 days</Button>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map(k => (
          <Card key={k.label} className="rounded-2xl">
            <CardContent className="p-4 text-center">
              <p className="text-xs text-muted-foreground">{k.label}</p>
              <p className="text-2xl font-heading mt-1">{k.value}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
        <Card className="lg:col-span-3 rounded-2xl">
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-body">Activity — Last 14 days</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={barData}>
                  <XAxis dataKey="day" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
                  <Tooltip />
                  <Bar dataKey="bookings" name="Bookings" fill="hsl(217,91%,60%)" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="chats" name="Chats" fill="hsl(40,13%,90%)" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className="flex gap-4 justify-center mt-2 text-xs">
              <div className="flex items-center gap-1">
                <span className="h-2.5 w-2.5 rounded-full bg-primary" />
                <span className="text-muted-foreground">Bookings</span>
              </div>
              <div className="flex items-center gap-1">
                <span className="h-2.5 w-2.5 rounded-full bg-muted" />
                <span className="text-muted-foreground">Chats</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="lg:col-span-2 rounded-2xl">
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-body">Booking Sources</CardTitle>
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
                  <span className="font-medium ml-auto">{s.value}%</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tables */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card className="rounded-2xl">
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-body">Top Questions Asked</CardTitle>
          </CardHeader>
          <CardContent>
            {topQuestions.length === 0 ? (
              <p className="text-sm text-muted-foreground py-4 text-center">No questions analyzed yet. Start conversations to see insights.</p>
            ) : (
              <div className="space-y-2">
                {topQuestions.map((q, i) => (
                  <div key={i} className={`flex items-center justify-between py-2 border-b last:border-0 ${!q.answered ? "bg-destructive/5 -mx-2 px-2 rounded-lg" : ""}`}>
                    <span className="text-sm">{q.q}</span>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-muted-foreground">{q.count}</span>
                      {!q.answered && <Button variant="link" size="sm" className="text-xs h-auto p-0 text-destructive">+ Train AI</Button>}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="rounded-2xl">
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-body">Peak Hours</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr>
                    <th className="text-left py-1 font-medium text-muted-foreground w-12"></th>
                    {days.map(d => <th key={d} className="text-center py-1 font-medium text-muted-foreground">{d}</th>)}
                  </tr>
                </thead>
                <tbody>
                  {heatmapData.map(row => (
                    <tr key={row.hour}>
                      <td className="py-1 text-muted-foreground">{row.hour}</td>
                      {row.values.map((v: number, i: number) => (
                        <td key={i} className="p-0.5 text-center">
                          <div
                            className="h-6 w-full rounded-sm"
                            style={{ background: `hsl(217, 91%, 60%, ${Math.min(v / 5, 1) * 0.8 + 0.1})` }}
                          />
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
