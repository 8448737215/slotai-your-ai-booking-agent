import { useState } from "react";
import { Plus, Calendar, List, MoreHorizontal, X } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";

const appointments = [
  { customer: "Rahul Sharma", phone: "+91 98765 43210", service: "Haircut", duration: "30 min", price: "₹300", date: "Today, 3:00 PM", source: "💬 Chat", status: "Confirmed" },
  { customer: "Priya Mehta", phone: "priya@email.com", service: "Hair Color", duration: "90 min", price: "₹1500", date: "Today, 5:00 PM", source: "📞 Call", status: "Confirmed" },
  { customer: "Amit Kumar", phone: "+91 87654 32109", service: "Facial", duration: "45 min", price: "₹800", date: "Tomorrow, 11:00 AM", source: "💬 Chat", status: "Confirmed" },
  { customer: "Neha Singh", phone: "+91 76543 21098", service: "Haircut", duration: "30 min", price: "₹400", date: "Tomorrow, 2:00 PM", source: "💬 Chat", status: "Pending" },
  { customer: "Vikram Patel", phone: "+91 65432 10987", service: "Beard Trim", duration: "20 min", price: "₹200", date: "Feb 24, 10:00 AM", source: "📞 Call", status: "Confirmed" },
];

const [selected, setSelected] = [null as typeof appointments[0] | null, (() => {}) as any];

export default function Appointments() {
  const [view, setView] = useState<"list" | "calendar">("list");
  const [detail, setDetail] = useState<typeof appointments[0] | null>(null);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <Button variant={view === "calendar" ? "default" : "outline"} size="sm" className="rounded-xl gap-1" onClick={() => setView("calendar")}>
            <Calendar className="h-4 w-4" /> Calendar
          </Button>
          <Button variant={view === "list" ? "default" : "outline"} size="sm" className="rounded-xl gap-1" onClick={() => setView("list")}>
            <List className="h-4 w-4" /> List
          </Button>
        </div>
        <Button size="sm" className="rounded-xl gap-1"><Plus className="h-4 w-4" /> Add Manual Booking</Button>
      </div>

      <Card className="rounded-2xl">
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead><tr className="text-muted-foreground border-b">
                <th className="text-left p-4 font-medium">Customer</th>
                <th className="text-left p-4 font-medium">Service</th>
                <th className="text-left p-4 font-medium">Date & Time</th>
                <th className="text-left p-4 font-medium">Source</th>
                <th className="text-left p-4 font-medium">Status</th>
                <th className="p-4"></th>
              </tr></thead>
              <tbody>
                {appointments.map((a, i) => (
                  <tr key={i} className="border-b last:border-0 hover:bg-muted/50 cursor-pointer" onClick={() => setDetail(a)}>
                    <td className="p-4">
                      <p className="font-medium">{a.customer}</p>
                      <p className="text-xs text-muted-foreground">{a.phone}</p>
                    </td>
                    <td className="p-4">
                      <p>{a.service}</p>
                      <p className="text-xs text-muted-foreground">{a.duration} · {a.price}</p>
                    </td>
                    <td className="p-4 text-muted-foreground">{a.date}</td>
                    <td className="p-4">{a.source}</td>
                    <td className="p-4">
                      <Badge variant="secondary" className={a.status === "Confirmed" ? "bg-green/10 text-green" : "bg-[hsl(var(--amber))]/10 text-[hsl(var(--amber))]"}>
                        {a.status === "Confirmed" ? "✅" : "⏳"} {a.status}
                      </Badge>
                    </td>
                    <td className="p-4"><MoreHorizontal className="h-4 w-4 text-muted-foreground" /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Detail panel */}
      <Sheet open={!!detail} onOpenChange={() => setDetail(null)}>
        <SheetContent className="w-full sm:max-w-md">
          <SheetHeader>
            <SheetTitle className="font-heading">Appointment Details</SheetTitle>
          </SheetHeader>
          {detail && (
            <div className="mt-6 space-y-4 text-sm">
              {[
                ["Customer", detail.customer],
                ["Phone", detail.phone],
                ["Service", `${detail.service} (${detail.duration})`],
                ["Date", detail.date],
                ["Price", detail.price],
                ["Source", detail.source],
                ["Status", detail.status],
              ].map(([l, v]) => (
                <div key={l} className="flex justify-between py-2 border-b">
                  <span className="text-muted-foreground">{l}</span>
                  <span className="font-medium">{v}</span>
                </div>
              ))}
              <div className="flex flex-col gap-2 pt-4">
                <Button variant="outline" size="sm" className="rounded-xl">View Chat Conversation</Button>
                <Button variant="outline" size="sm" className="rounded-xl">Send Reminder</Button>
                <Button variant="outline" size="sm" className="rounded-xl text-destructive">Cancel Appointment</Button>
              </div>
            </div>
          )}
        </SheetContent>
      </Sheet>
    </div>
  );
}
