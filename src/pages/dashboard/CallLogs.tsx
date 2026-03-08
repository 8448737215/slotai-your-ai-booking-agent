import { useEffect, useState } from "react";
import { Phone, ArrowDownLeft, ArrowUpRight, Loader2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { useBusiness } from "@/hooks/use-business";
import { format, formatDistanceToNow } from "date-fns";

interface CallLog {
  id: string;
  caller_number: string | null;
  direction: string;
  duration_seconds: number | null;
  outcome: string | null;
  status: string | null;
  transcript: string | null;
  summary: string | null;
  recording_url: string | null;
  created_at: string | null;
  extracted_data: any;
}

export default function CallLogs() {
  const { business } = useBusiness();
  const [calls, setCalls] = useState<CallLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [detail, setDetail] = useState<CallLog | null>(null);
  const [stats, setStats] = useState({
    total: 0,
    booked: 0,
    avgDuration: "0m 0s",
    missed: 0,
  });

  useEffect(() => {
    if (!business) return;

    const fetchCalls = async () => {
      setLoading(true);
      const { data, error } = await supabase
        .from("call_logs")
        .select("*")
        .eq("business_id", business.id)
        .order("created_at", { ascending: false })
        .limit(100);

      if (error) {
        console.error("Error fetching call logs:", error);
        setLoading(false);
        return;
      }

      setCalls(data || []);

      // Calculate stats
      const total = data?.length || 0;
      const booked = data?.filter(c => c.outcome === "booked").length || 0;
      const missed = data?.filter(c => c.outcome === "missed" || c.status === "missed").length || 0;
      const totalSeconds = data?.reduce((sum, c) => sum + (c.duration_seconds || 0), 0) || 0;
      const avgSeconds = total > 0 ? Math.round(totalSeconds / total) : 0;
      const avgMin = Math.floor(avgSeconds / 60);
      const avgSec = avgSeconds % 60;

      setStats({
        total,
        booked,
        avgDuration: `${avgMin}m ${avgSec}s`,
        missed,
      });

      setLoading(false);
    };

    fetchCalls();
  }, [business]);

  const formatDuration = (seconds: number | null) => {
    if (!seconds || seconds === 0) return "—";
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}m ${s < 10 ? "0" : ""}${s}s`;
  };

  const getOutcomeIcon = (outcome: string | null) => {
    switch (outcome?.toLowerCase()) {
      case "booked": return "✅";
      case "completed": return "💬";
      case "inquiry": return "💬";
      case "missed": return "❌";
      case "reminder ok": return "🔔";
      default: return "📞";
    }
  };

  const formatDate = (dateStr: string | null) => {
    if (!dateStr) return "—";
    const date = new Date(dateStr);
    const now = new Date();
    const diffHours = (now.getTime() - date.getTime()) / (1000 * 60 * 60);
    
    if (diffHours < 24) {
      return `Today, ${format(date, "h:mm a")}`;
    } else if (diffHours < 48) {
      return `Yesterday, ${format(date, "h:mm a")}`;
    }
    return format(date, "MMM d, h:mm a");
  };

  const parseTranscript = (call: CallLog) => {
    // Try to get structured messages from extracted_data
    const messages = call.extracted_data?.messages;
    if (Array.isArray(messages) && messages.length > 0) {
      return messages.map((m: any) => ({
        speaker: m.role === "assistant" ? "AI" : "Customer",
        text: m.message || m.content || "",
      })).filter((m: any) => m.text);
    }
    
    // Fallback to parsing transcript text
    if (call.transcript) {
      const lines = call.transcript.split("\n").filter(l => l.trim());
      return lines.map(line => {
        if (line.startsWith("AI:")) {
          return { speaker: "AI", text: line.replace("AI:", "").trim() };
        } else if (line.startsWith("Customer:")) {
          return { speaker: "Customer", text: line.replace("Customer:", "").trim() };
        }
        return { speaker: "Unknown", text: line };
      });
    }
    
    return [];
  };

  const statCards = [
    { label: "Total Calls", value: String(stats.total) },
    { label: "Booked", value: `${stats.booked} (${stats.total > 0 ? Math.round((stats.booked / stats.total) * 100) : 0}%)` },
    { label: "Avg Duration", value: stats.avgDuration },
    { label: "Missed", value: String(stats.missed) },
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map(s => (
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
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
            </div>
          ) : calls.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <Phone className="h-8 w-8 mx-auto mb-2 opacity-50" />
              <p>No voice calls yet</p>
              <p className="text-sm">Calls will appear here when customers use voice chat</p>
            </div>
          ) : (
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
                  {calls.map((c) => (
                    <tr key={c.id} className="border-b last:border-0 hover:bg-muted/50 cursor-pointer" onClick={() => setDetail(c)}>
                      <td className="p-4 font-mono text-xs">{c.caller_number || "Widget Call"}</td>
                      <td className="p-4">
                        <span className="flex items-center gap-1">
                          {c.direction === "outbound" ? <ArrowUpRight className="h-3 w-3" /> : <ArrowDownLeft className="h-3 w-3" />}
                          {c.direction === "outbound" ? "Outbound" : "Inbound"}
                        </span>
                      </td>
                      <td className="p-4 text-muted-foreground">{formatDuration(c.duration_seconds)}</td>
                      <td className="p-4">
                        <span className="flex items-center gap-1">
                          {getOutcomeIcon(c.outcome)} {c.outcome || "—"}
                        </span>
                      </td>
                      <td className="p-4 text-muted-foreground">{formatDate(c.created_at)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      <Sheet open={!!detail} onOpenChange={() => setDetail(null)}>
        <SheetContent className="w-full sm:max-w-md overflow-y-auto">
          <SheetHeader>
            <SheetTitle className="font-heading">Call Details</SheetTitle>
          </SheetHeader>
          {detail && (
            <div className="mt-6 space-y-4 text-sm">
              {[
                ["Direction", detail.direction === "outbound" ? "Outbound" : "Inbound"],
                ["Caller", detail.caller_number || "Widget Call"],
                ["Duration", formatDuration(detail.duration_seconds)],
                ["Outcome", `${getOutcomeIcon(detail.outcome)} ${detail.outcome || "—"}`],
                ["Date", formatDate(detail.created_at)],
              ].map(([l, v]) => (
                <div key={l} className="flex justify-between py-2 border-b">
                  <span className="text-muted-foreground">{l}</span>
                  <span className="font-medium">{v}</span>
                </div>
              ))}

              {detail.summary && (
                <div className="pt-2">
                  <p className="font-medium mb-2">📝 Summary</p>
                  <p className="text-muted-foreground bg-muted rounded-xl p-3">{detail.summary}</p>
                </div>
              )}

              {parseTranscript(detail).length > 0 && (
                <div className="pt-4">
                  <p className="font-medium mb-3">📋 Transcript</p>
                  <div className="space-y-3 bg-muted rounded-xl p-4 max-h-80 overflow-y-auto">
                    {parseTranscript(detail).map((t, i) => (
                      <div key={i}>
                        <span className={`text-xs font-medium ${t.speaker === "AI" ? "text-primary" : "text-muted-foreground"}`}>
                          {t.speaker}:
                        </span>
                        <p className="text-sm mt-0.5">"{t.text}"</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {detail.recording_url && (
                <Button 
                  variant="outline" 
                  size="sm" 
                  className="rounded-xl w-full mt-4"
                  onClick={() => window.open(detail.recording_url!, "_blank")}
                >
                  ▶ Play Recording
                </Button>
              )}
            </div>
          )}
        </SheetContent>
      </Sheet>
    </div>
  );
}
