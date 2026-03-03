import { useEffect, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { Calendar, List, MoreHorizontal, RefreshCw, Search, MessageSquare } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { useBusiness } from "@/hooks/use-business";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

interface Appointment {
  id: string;
  customer_name: string;
  customer_phone: string | null;
  customer_email: string | null;
  service_name: string | null;
  appointment_date: string;
  appointment_time: string;
  status: string;
  source: string | null;
  notes: string | null;
  session_id: string | null;
  created_at: string;
}

export default function Appointments() {
  const { business } = useBusiness();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [detail, setDetail] = useState<Appointment | null>(null);
  const [filter, setFilter] = useState<"all" | "confirmed" | "cancelled">("all");
  const [search, setSearch] = useState("");

  const fetchAppointments = useCallback(async () => {
    if (!business?.id) return;
    setLoading(true);
    let query = supabase
      .from("appointments")
      .select("*")
      .eq("business_id", business.id)
      .order("appointment_date", { ascending: false })
      .order("appointment_time", { ascending: false })
      .limit(100);

    if (filter !== "all") {
      query = query.eq("status", filter);
    }

    const { data, error } = await query;
    if (error) {
      console.error("Fetch appointments error:", error);
    }
    setAppointments((data as Appointment[]) || []);
    setLoading(false);
  }, [business?.id, filter]);

  useEffect(() => {
    fetchAppointments();
    // Auto-refresh every 30s
    const interval = setInterval(fetchAppointments, 30000);
    return () => clearInterval(interval);
  }, [fetchAppointments]);

  const cancelAppointment = async (id: string) => {
    const { error } = await supabase
      .from("appointments")
      .update({ status: "cancelled" })
      .eq("id", id);

    if (error) {
      toast({ title: "Error", description: "Failed to cancel appointment", variant: "destructive" });
    } else {
      toast({ title: "Cancelled", description: "Appointment has been cancelled" });
      setDetail(null);
      fetchAppointments();
    }
  };

  const filtered = appointments.filter((a) => {
    if (!search) return true;
    const s = search.toLowerCase();
    return (
      a.customer_name?.toLowerCase().includes(s) ||
      a.customer_phone?.toLowerCase().includes(s) ||
      a.service_name?.toLowerCase().includes(s)
    );
  });

  const formatDate = (date: string) => {
    try {
      return new Date(date).toLocaleDateString("en-IN", {
        day: "numeric", month: "short", year: "numeric",
      });
    } catch { return date; }
  };

  const formatTime = (time: string) => {
    if (!time) return "";
    const [h, m] = time.split(":");
    const hour = parseInt(h);
    const ampm = hour >= 12 ? "PM" : "AM";
    const h12 = hour % 12 || 12;
    return `${h12}:${m} ${ampm}`;
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          {(["all", "confirmed", "cancelled"] as const).map((f) => (
            <Button
              key={f}
              variant={filter === f ? "default" : "outline"}
              size="sm"
              className="rounded-xl capitalize"
              onClick={() => setFilter(f)}
            >
              {f}
            </Button>
          ))}
        </div>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-2 bg-muted rounded-lg px-3 py-1.5">
            <Search className="h-4 w-4 text-muted-foreground" />
            <input
              placeholder="Search bookings..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="bg-transparent text-sm outline-none w-40 placeholder:text-muted-foreground"
            />
          </div>
          <Button variant="outline" size="sm" className="rounded-xl gap-1" onClick={fetchAppointments}>
            <RefreshCw className="h-4 w-4" /> Refresh
          </Button>
        </div>
      </div>

      <Card className="rounded-2xl">
        <CardContent className="p-0">
          {loading ? (
            <div className="p-12 text-center text-muted-foreground">Loading bookings...</div>
          ) : filtered.length === 0 ? (
            <div className="p-12 text-center">
              <p className="text-lg font-medium mb-2">No bookings yet</p>
              <p className="text-sm text-muted-foreground">
                Your AI agent will fill this up! Bookings made through the chatbot will appear here.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-muted-foreground border-b">
                    <th className="text-left p-4 font-medium">Customer</th>
                    <th className="text-left p-4 font-medium">Service</th>
                    <th className="text-left p-4 font-medium">Date & Time</th>
                    <th className="text-left p-4 font-medium">Source</th>
                    <th className="text-left p-4 font-medium">Status</th>
                    <th className="p-4"></th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((a) => (
                    <tr
                      key={a.id}
                      className="border-b last:border-0 hover:bg-muted/50 cursor-pointer"
                      onClick={() => setDetail(a)}
                    >
                      <td className="p-4">
                        <p className="font-medium">{a.customer_name}</p>
                        <p className="text-xs text-muted-foreground">{a.customer_phone || a.customer_email || "—"}</p>
                      </td>
                      <td className="p-4">{a.service_name || "—"}</td>
                      <td className="p-4 text-muted-foreground">
                        {formatDate(a.appointment_date)} · {formatTime(a.appointment_time)}
                      </td>
                      <td className="p-4">
                        <span className="text-xs">
                          {a.source === "chat" ? "💬 Chat" : a.source === "call" ? "📞 Call" : a.source || "—"}
                        </span>
                      </td>
                      <td className="p-4">
                        <Badge
                          variant="secondary"
                          className={
                            a.status === "confirmed"
                              ? "bg-green/10 text-green"
                              : a.status === "cancelled"
                                ? "bg-destructive/10 text-destructive"
                                : "bg-[hsl(var(--amber))]/10 text-[hsl(var(--amber))]"
                          }
                        >
                          {a.status === "confirmed" ? "✅" : a.status === "cancelled" ? "❌" : "⏳"} {a.status}
                        </Badge>
                      </td>
                      <td className="p-4">
                        <MoreHorizontal className="h-4 w-4 text-muted-foreground" />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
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
                ["Customer", detail.customer_name],
                ["Phone", detail.customer_phone || "—"],
                ["Service", detail.service_name || "—"],
                ["Date", formatDate(detail.appointment_date)],
                ["Time", formatTime(detail.appointment_time)],
                ["Source", detail.source || "—"],
                ["Status", detail.status],
                ["Notes", detail.notes || "—"],
                ["Booked at", new Date(detail.created_at).toLocaleString("en-IN")],
              ].map(([l, v]) => (
                <div key={l} className="flex justify-between py-2 border-b">
                  <span className="text-muted-foreground">{l}</span>
                  <span className="font-medium text-right max-w-[200px]">{v}</span>
                </div>
              ))}
              <div className="flex flex-col gap-2 pt-4">
                {detail.session_id && (
                  <Button
                    variant="outline"
                    size="sm"
                    className="rounded-xl gap-1"
                    onClick={() => navigate(`/dashboard/chats?session=${detail.session_id}`)}
                  >
                    <MessageSquare className="h-4 w-4" /> View Chat History
                  </Button>
                )}
                {detail.status === "confirmed" && (
                  <Button
                    variant="outline"
                    size="sm"
                    className="rounded-xl text-destructive"
                    onClick={() => cancelAppointment(detail.id)}
                  >
                    Cancel Appointment
                  </Button>
                )}
              </div>
            </div>
          )}
        </SheetContent>
      </Sheet>
    </div>
  );
}
