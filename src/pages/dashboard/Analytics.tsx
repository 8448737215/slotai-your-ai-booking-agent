import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, PieChart, Pie, Cell } from "recharts";

const kpis = [
  { label: "Total Chats", value: "234" },
  { label: "Booking Rate", value: "43%" },
  { label: "Calls Handled", value: "89" },
  { label: "Questions Answered", value: "97%" },
];

const barData = Array.from({ length: 14 }, (_, i) => ({
  day: `${i + 9}/2`,
  bookings: Math.floor(Math.random() * 10) + 2,
  chats: Math.floor(Math.random() * 15) + 5,
}));

const sourceData = [
  { name: "Chat Widget", value: 68, color: "hsl(217, 91%, 60%)" },
  { name: "Voice Calls", value: 24, color: "hsl(0, 0%, 4%)" },
  { name: "Manual", value: 8, color: "hsl(40, 13%, 90%)" },
];

const topQuestions = [
  { q: "What are your prices?", count: 47, answered: true },
  { q: "What are your working hours?", count: 34, answered: true },
  { q: "Where are you located?", count: 28, answered: true },
  { q: "Do you offer home service?", count: 12, answered: false },
  { q: "How do I cancel my appointment?", count: 8, answered: true },
];

const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const hours = ["10am", "11am", "12pm", "1pm", "2pm", "3pm", "4pm", "5pm", "6pm"];
const heatmapData = hours.map(h => ({
  hour: h,
  values: days.map(() => Math.floor(Math.random() * 10)),
}));

export default function Analytics() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-heading">Analytics</h2>
        <Button variant="outline" size="sm" className="rounded-xl">Last 7 days ▾</Button>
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
                  <Bar dataKey="bookings" fill="hsl(217,91%,60%)" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="chats" fill="hsl(40,13%,90%)" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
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
                      {row.values.map((v, i) => (
                        <td key={i} className="p-0.5 text-center">
                          <div
                            className="h-6 w-full rounded-sm"
                            style={{ background: `hsl(217, 91%, 60%, ${Math.min(v / 10, 1)})` }}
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
