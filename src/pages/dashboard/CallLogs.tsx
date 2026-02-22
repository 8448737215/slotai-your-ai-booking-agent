import { useState } from "react";
import { Phone, ArrowDownLeft, ArrowUpRight } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";

const stats = [
  { label: "Total Calls", value: "47" },
  { label: "Booked", value: "31 (66%)" },
  { label: "Avg Duration", value: "2m 14s" },
  { label: "Missed", value: "4" },
];

const calls = [
  { caller: "+91 9876XXXXX", direction: "Inbound", duration: "2m 34s", outcome: "Booked", outcomeIcon: "✅", date: "Today, 3:12 PM", transcript: [
    { speaker: "AI", text: "Hi! Welcome to John's Salon. How can I help you?" },
    { speaker: "Customer", text: "I want to book a haircut for tomorrow afternoon" },
    { speaker: "AI", text: "We have 2pm and 4pm available tomorrow. Which works for you?" },
    { speaker: "Customer", text: "4pm please" },
    { speaker: "AI", text: "Great! Booked for tomorrow at 4pm. You'll receive a confirmation." },
  ]},
  { caller: "+91 8765XXXXX", direction: "Inbound", duration: "0m 45s", outcome: "Inquiry only", outcomeIcon: "💬", date: "Today, 1:45 PM", transcript: [] },
  { caller: "+91 7654XXXXX", direction: "Outbound", duration: "1m 12s", outcome: "Reminder OK", outcomeIcon: "🔔", date: "Today, 11:00 AM", transcript: [] },
  { caller: "+91 6543XXXXX", direction: "Inbound", duration: "—", outcome: "Missed", outcomeIcon: "❌", date: "Yesterday", transcript: [] },
];

export default function CallLogs() {
  const [detail, setDetail] = useState<typeof calls[0] | null>(null);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map(s => (
          <Card key={s.label} className="rounded-2xl">
            <CardContent className="p-4 text-center">
              <p className="text-xs text-muted-foreground">{s.label}</p>
              <p className="text-2xl font-heading mt-1">{s.value}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="rounded-2xl">
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead><tr className="text-muted-foreground border-b">
                <th className="text-left p-4 font-medium">Caller</th>
                <th className="text-left p-4 font-medium">Direction</th>
                <th className="text-left p-4 font-medium">Duration</th>
                <th className="text-left p-4 font-medium">Outcome</th>
                <th className="text-left p-4 font-medium">Date</th>
              </tr></thead>
              <tbody>
                {calls.map((c, i) => (
                  <tr key={i} className="border-b last:border-0 hover:bg-muted/50 cursor-pointer" onClick={() => setDetail(c)}>
                    <td className="p-4 font-mono text-xs">{c.caller}</td>
                    <td className="p-4">
                      <span className="flex items-center gap-1">
                        {c.direction === "Inbound" ? <ArrowDownLeft className="h-3 w-3" /> : <ArrowUpRight className="h-3 w-3" />}
                        {c.direction}
                      </span>
                    </td>
                    <td className="p-4 text-muted-foreground">{c.duration}</td>
                    <td className="p-4">{c.outcomeIcon} {c.outcome}</td>
                    <td className="p-4 text-muted-foreground">{c.date}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      <Sheet open={!!detail} onOpenChange={() => setDetail(null)}>
        <SheetContent className="w-full sm:max-w-md">
          <SheetHeader>
            <SheetTitle className="font-heading">Call Details</SheetTitle>
          </SheetHeader>
          {detail && (
            <div className="mt-6 space-y-4 text-sm">
              {[
                ["Direction", detail.direction],
                ["Caller", detail.caller],
                ["Duration", detail.duration],
                ["Outcome", `${detail.outcomeIcon} ${detail.outcome}`],
                ["Date", detail.date],
              ].map(([l, v]) => (
                <div key={l} className="flex justify-between py-2 border-b">
                  <span className="text-muted-foreground">{l}</span>
                  <span className="font-medium">{v}</span>
                </div>
              ))}
              {detail.transcript.length > 0 && (
                <div className="pt-4">
                  <p className="font-medium mb-3">📋 Transcript</p>
                  <div className="space-y-3 bg-muted rounded-xl p-4">
                    {detail.transcript.map((t, i) => (
                      <div key={i}>
                        <span className="text-xs font-medium text-muted-foreground">{t.speaker}:</span>
                        <p className="text-sm mt-0.5">"{t.text}"</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              <Button variant="outline" size="sm" className="rounded-xl w-full mt-4">▶ Play Recording</Button>
            </div>
          )}
        </SheetContent>
      </Sheet>
    </div>
  );
}
