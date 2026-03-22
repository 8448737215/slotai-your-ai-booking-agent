import { useEffect, useState, useCallback, useRef } from "react";
import { useNavigate } from "react-router-dom";
import {
  Calendar, MoreHorizontal, RefreshCw, Search, MessageSquare, Bot, User,
  Phone, Mail, Clock, MapPin, FileText, CalendarCheck, X, ChevronRight,
  Filter, Plus, UserCircle, Sparkles
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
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
  duration_minutes: number | null;
}

interface ConvMessage {
  id: string;
  role: string;
  content: string;
  created_at: string;
}

interface ConvItem {
  id: string;
  session_id: string;
  customer_name: string | null;
  customer_phone: string | null;
  source_url: string | null;
  appointment_id: string | null;
  created_at: string;
  updated_at: string;
  messages: ConvMessage[];
}

export default function Appointments() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-heading text-2xl md:text-3xl">Appointments</h1>
          <p className="text-sm text-muted-foreground mt-1">Manage all your bookings and customer conversations</p>
        </div>
      </div>

      <Tabs defaultValue="bookings" className="w-full">
        <TabsList className="rounded-xl bg-muted/60 p-1">
          <TabsTrigger value="bookings" className="rounded-lg gap-2 data-[state=active]:bg-card data-[state=active]:shadow-sm">
            <CalendarCheck className="h-4 w-4" /> Bookings
          </TabsTrigger>
          <TabsTrigger value="conversations" className="rounded-lg gap-2 data-[state=active]:bg-card data-[state=active]:shadow-sm">
            <MessageSquare className="h-4 w-4" /> Conversations
          </TabsTrigger>
        </TabsList>

        <TabsContent value="bookings" className="mt-6">
          <BookingsView />
        </TabsContent>

        <TabsContent value="conversations" className="mt-6">
          <ConversationsView />
        </TabsContent>
      </Tabs>
    </div>
  );
}

// ━━ BOOKINGS VIEW ━━━━━━━━━━━━━━━━━━━━━━━━

function BookingsView() {
  const { business } = useBusiness();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [detail, setDetail] = useState<Appointment | null>(null);
  const [filter, setFilter] = useState<"all" | "confirmed" | "pending" | "cancelled">("all");
  const [sourceFilter, setSourceFilter] = useState<"all" | "chat" | "voice" | "manual">("all");
  const [search, setSearch] = useState("");

  const fetchAppointments = useCallback(async () => {
    if (!business?.id) return;
    setLoading(true);
    let query = supabase
      .from("appointments")
      .select("*")
      .eq("business_id", business.id)
      .order("created_at", { ascending: false })
      .limit(200);

    if (filter !== "all") {
      query = query.eq("status", filter);
    }
    if (sourceFilter !== "all") {
      if (sourceFilter === "voice") {
        query = query.in("source", ["voice", "call"]);
      } else if (sourceFilter === "manual") {
        query = query.or("source.is.null,source.eq.manual");
      } else {
        query = query.eq("source", sourceFilter);
      }
    }

    const { data, error } = await query;
    if (error) {
      console.error("Fetch appointments error:", error);
      toast({ title: "Error", description: "Failed to load bookings: " + error.message, variant: "destructive" });
    }
    setAppointments((data as Appointment[]) || []);
    setLoading(false);
  }, [business?.id, filter, sourceFilter]);

  useEffect(() => {
    fetchAppointments();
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
      a.service_name?.toLowerCase().includes(s) ||
      (a.source || "").toLowerCase().includes(s)
    );
  });

  const formatDate = (date: string) => {
    try {
      return new Date(date).toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short", year: "numeric" });
    } catch { return date; }
  };

  const formatDateShort = (date: string) => {
    try {
      return new Date(date).toLocaleDateString("en-IN", { day: "numeric", month: "short" });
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

  const getStatusConfig = (status: string) => {
    switch (status) {
      case "confirmed":
        return { color: "bg-emerald-500/10 text-emerald-600 border-emerald-500/20", icon: "✓", label: "Confirmed" };
      case "cancelled":
        return { color: "bg-red-500/10 text-red-500 border-red-500/20", icon: "✕", label: "Cancelled" };
      case "completed":
        return { color: "bg-blue-500/10 text-blue-500 border-blue-500/20", icon: "✓", label: "Completed" };
      default:
        return { color: "bg-amber-500/10 text-amber-600 border-amber-500/20", icon: "⏳", label: status || "Pending" };
    }
  };

  const getSourceIcon = (source: string | null) => {
    if (source === "chat") return <MessageSquare className="h-3.5 w-3.5" />;
    if (source === "call" || source === "voice") return <Phone className="h-3.5 w-3.5" />;
    return <Calendar className="h-3.5 w-3.5" />;
  };

  // Stats
  const todayStr = new Date().toISOString().split("T")[0];
  const todayCount = appointments.filter(a => a.appointment_date === todayStr && a.status !== "cancelled").length;
  const confirmedCount = appointments.filter(a => a.status === "confirmed").length;
  const cancelledCount = appointments.filter(a => a.status === "cancelled").length;
  const voiceCount = appointments.filter(a => a.source === "voice" || a.source === "call").length;
  const chatCount = appointments.filter(a => a.source === "chat").length;

  return (
    <>
      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        {[
          { label: "Today's Bookings", value: todayCount, icon: CalendarCheck, accent: "text-primary" },
          { label: "Total Bookings", value: appointments.length, icon: Calendar, accent: "text-foreground" },
          { label: "Confirmed", value: confirmedCount, icon: Sparkles, accent: "text-emerald-500" },
          { label: "Cancelled", value: cancelledCount, icon: X, accent: "text-red-500" },
        ].map((stat) => (
          <Card key={stat.label} className="rounded-2xl border-border/60 hover:border-border transition-colors">
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-3">
                <div className={`w-9 h-9 rounded-xl bg-muted flex items-center justify-center ${stat.accent}`}>
                  <stat.icon className="h-4.5 w-4.5" />
                </div>
              </div>
              <p className="text-2xl font-bold tracking-tight">{stat.value}</p>
              <p className="text-xs text-muted-foreground mt-0.5">{stat.label}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Filters & Search */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <div className="flex items-center gap-2 flex-wrap">
          <div className="flex items-center bg-muted/60 rounded-xl p-1">
            {(["all", "confirmed", "pending", "cancelled"] as const).map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all capitalize ${
                  filter === f
                    ? "bg-card text-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {f}
              </button>
            ))}
          </div>
          <div className="flex items-center bg-muted/60 rounded-xl p-1">
            {(["all", "chat", "voice", "manual"] as const).map((s) => (
              <button
                key={s}
                onClick={() => setSourceFilter(s)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all capitalize flex items-center gap-1.5 ${
                  sourceFilter === s
                    ? "bg-card text-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {s === "chat" && <MessageSquare className="h-3 w-3" />}
                {s === "voice" && <Phone className="h-3 w-3" />}
                {s === "all" ? "All Sources" : s}
              </button>
            ))}
          </div>
        </div>
        <div className="flex items-center gap-2">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <input
              placeholder="Search bookings..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="bg-muted/60 rounded-xl pl-9 pr-4 py-2 text-sm outline-none w-52 placeholder:text-muted-foreground border border-transparent focus:border-border transition-colors"
            />
          </div>
          <Button variant="outline" size="sm" className="rounded-xl gap-1.5 h-9" onClick={fetchAppointments}>
            <RefreshCw className="h-3.5 w-3.5" /> Refresh
          </Button>
        </div>
      </div>

      {/* Booking Cards */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3].map((i) => (
            <Card key={i} className="rounded-2xl animate-pulse">
              <CardContent className="p-5">
                <div className="h-4 bg-muted rounded w-2/3 mb-3" />
                <div className="h-3 bg-muted rounded w-1/2 mb-2" />
                <div className="h-3 bg-muted rounded w-1/3" />
              </CardContent>
            </Card>
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <Card className="rounded-2xl border-dashed">
          <CardContent className="p-16 text-center">
            <div className="w-16 h-16 rounded-2xl bg-muted flex items-center justify-center mx-auto mb-4">
              <Calendar className="h-7 w-7 text-muted-foreground" />
            </div>
            <p className="text-lg font-semibold mb-2">No bookings yet</p>
            <p className="text-sm text-muted-foreground max-w-sm mx-auto">
              Your AI agent will fill this up! Bookings made through the chatbot or voice calls will appear here.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((a) => {
            const statusCfg = getStatusConfig(a.status);
            const isToday = a.appointment_date === todayStr;
            return (
              <Card
                key={a.id}
                className={`rounded-2xl cursor-pointer hover:shadow-md hover:border-border transition-all duration-200 group ${
                  isToday ? "border-primary/30 bg-primary/[0.02]" : "border-border/60"
                }`}
                onClick={() => setDetail(a)}
              >
                <CardContent className="p-5">
                  {/* Header */}
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-semibold text-sm">
                        {a.customer_name?.charAt(0)?.toUpperCase() || "?"}
                      </div>
                      <div>
                        <p className="font-semibold text-sm">{a.customer_name}</p>
                        <div className="flex items-center gap-1.5 text-xs text-muted-foreground mt-0.5">
                          {a.customer_phone && (
                            <>
                              <Phone className="h-3 w-3" />
                              <span>{a.customer_phone}</span>
                            </>
                          )}
                          {!a.customer_phone && a.customer_email && (
                            <>
                              <Mail className="h-3 w-3" />
                              <span className="truncate max-w-[140px]">{a.customer_email}</span>
                            </>
                          )}
                          {!a.customer_phone && !a.customer_email && <span>No contact</span>}
                        </div>
                      </div>
                    </div>
                    <Badge className={`text-[10px] border ${statusCfg.color} font-medium`}>
                      {statusCfg.label}
                    </Badge>
                  </div>

                  {/* Details */}
                  <div className="space-y-2.5 mb-4">
                    {a.service_name && (
                      <div className="flex items-center gap-2.5 text-sm">
                        <div className="w-7 h-7 rounded-lg bg-muted flex items-center justify-center flex-shrink-0">
                          <Sparkles className="h-3.5 w-3.5 text-muted-foreground" />
                        </div>
                        <span className="font-medium">{a.service_name}</span>
                      </div>
                    )}
                    <div className="flex items-center gap-2.5 text-sm">
                      <div className="w-7 h-7 rounded-lg bg-muted flex items-center justify-center flex-shrink-0">
                        <Calendar className="h-3.5 w-3.5 text-muted-foreground" />
                      </div>
                      <span>
                        {isToday ? (
                          <span className="text-primary font-medium">Today</span>
                        ) : (
                          formatDateShort(a.appointment_date)
                        )}
                        {" · "}
                        <span className="font-medium">{formatTime(a.appointment_time)}</span>
                      </span>
                    </div>
                    {a.duration_minutes && (
                      <div className="flex items-center gap-2.5 text-sm text-muted-foreground">
                        <div className="w-7 h-7 rounded-lg bg-muted flex items-center justify-center flex-shrink-0">
                          <Clock className="h-3.5 w-3.5 text-muted-foreground" />
                        </div>
                        <span>{a.duration_minutes} min</span>
                      </div>
                    )}
                  </div>

                  {/* Footer */}
                  <div className="flex items-center justify-between pt-3 border-t border-border/40">
                    <div className={`flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-full font-medium ${
                      a.source === "voice" || a.source === "call"
                        ? "bg-violet-500/10 text-violet-600"
                        : a.source === "chat"
                          ? "bg-blue-500/10 text-blue-600"
                          : "bg-neutral-100 text-neutral-500"
                    }`}>
                      {getSourceIcon(a.source)}
                      <span className="capitalize">{a.source === "call" ? "Voice" : a.source || "Manual"}</span>
                    </div>
                    <ChevronRight className="h-4 w-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* Detail Sheet */}
      <Sheet open={!!detail} onOpenChange={() => setDetail(null)}>
        <SheetContent className="w-full sm:max-w-lg p-0">
          {detail && (() => {
            const statusCfg = getStatusConfig(detail.status);
            return (
              <div className="flex flex-col h-full">
                {/* Sheet Header */}
                <div className="p-6 pb-4 border-b">
                  <SheetHeader>
                    <SheetTitle className="font-heading text-xl">Booking Details</SheetTitle>
                  </SheetHeader>
                </div>

                <div className="flex-1 overflow-y-auto p-6 space-y-6">
                  {/* Customer Card */}
                  <div className="flex items-center gap-4 p-4 rounded-2xl bg-muted/50">
                    <div className="w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-lg">
                      {detail.customer_name?.charAt(0)?.toUpperCase() || "?"}
                    </div>
                    <div className="flex-1">
                      <p className="font-semibold text-lg">{detail.customer_name}</p>
                      <div className="flex flex-wrap gap-3 mt-1">
                        {detail.customer_phone && (
                          <a href={`tel:${detail.customer_phone}`} className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors">
                            <Phone className="h-3.5 w-3.5" /> {detail.customer_phone}
                          </a>
                        )}
                        {detail.customer_email && (
                          <a href={`mailto:${detail.customer_email}`} className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors">
                            <Mail className="h-3.5 w-3.5" /> {detail.customer_email}
                          </a>
                        )}
                      </div>
                    </div>
                    <Badge className={`text-xs border ${statusCfg.color} font-medium`}>
                      {statusCfg.label}
                    </Badge>
                  </div>

                  {/* Appointment Info */}
                  <div className="space-y-1">
                    <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-3">Appointment Info</p>
                    <div className="space-y-0">
                      {[
                        { icon: Sparkles, label: "Service", value: detail.service_name || "Not specified" },
                        { icon: Calendar, label: "Date", value: formatDate(detail.appointment_date) },
                        { icon: Clock, label: "Time", value: formatTime(detail.appointment_time) },
                        { icon: Clock, label: "Duration", value: detail.duration_minutes ? `${detail.duration_minutes} minutes` : "30 minutes" },
                      ].map((item) => (
                        <div key={item.label} className="flex items-center gap-3 py-3 border-b border-border/40 last:border-0">
                          <div className="w-8 h-8 rounded-lg bg-muted flex items-center justify-center flex-shrink-0">
                            <item.icon className="h-4 w-4 text-muted-foreground" />
                          </div>
                          <div className="flex-1 flex items-center justify-between">
                            <span className="text-sm text-muted-foreground">{item.label}</span>
                            <span className="text-sm font-medium">{item.value}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Source & Meta */}
                  <div className="space-y-1">
                    <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-3">Booking Source</p>
                    <div className="flex items-center gap-3 p-3 rounded-xl bg-muted/50">
                      <div className={`flex items-center justify-center w-8 h-8 rounded-lg ${
                        detail.source === "voice" || detail.source === "call"
                          ? "bg-violet-500/10 text-violet-600"
                          : detail.source === "chat"
                            ? "bg-blue-500/10 text-blue-600"
                            : "bg-neutral-200 text-neutral-600"
                      }`}>
                        {getSourceIcon(detail.source)}
                      </div>
                      <span className="text-sm font-medium capitalize">
                         {detail.source === "voice" || detail.source === "call" ? "Voice AI" : detail.source === "chat" ? "Chat AI" : detail.source || "Manual"}
                      </span>
                      <span className="text-xs text-muted-foreground ml-auto">
                        Booked {new Date(detail.created_at).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" })}
                      </span>
                    </div>
                  </div>

                  {/* Notes */}
                  {detail.notes && (
                    <div className="space-y-1">
                      <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-3">Notes</p>
                      <div className="p-3 rounded-xl bg-muted/50 text-sm leading-relaxed">
                        {detail.notes}
                      </div>
                    </div>
                  )}
                </div>

                {/* Actions */}
                <div className="p-6 border-t space-y-2">
                  {detail.session_id && (
                    <Button variant="outline" className="w-full rounded-xl gap-2 h-11" onClick={() => navigate(`/dashboard/chats?session=${detail.session_id}`)}>
                      <MessageSquare className="h-4 w-4" /> View Chat History
                    </Button>
                  )}
                  {detail.status === "confirmed" && (
                    <Button variant="outline" className="w-full rounded-xl gap-2 h-11 text-red-500 hover:text-red-600 hover:bg-red-500/5" onClick={() => cancelAppointment(detail.id)}>
                      <X className="h-4 w-4" /> Cancel Appointment
                    </Button>
                  )}
                </div>
              </div>
            );
          })()}
        </SheetContent>
      </Sheet>
    </>
  );
}

// ━━ CONVERSATIONS VIEW ━━━━━━━━━━━━━━━━━━━━━━━━

function ConversationsView() {
  const { business } = useBusiness();
  const [conversations, setConversations] = useState<ConvItem[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [selectedMessages, setSelectedMessages] = useState<ConvMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!business?.id) return;
    loadConversations();
  }, [business?.id]);

  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [selectedMessages]);

  async function loadConversations() {
    setLoading(true);
    try {
      const { data: cb } = await supabase
        .from("chatbots")
        .select("id")
        .eq("business_id", business!.id)
        .limit(1)
        .single();

      if (!cb) { setLoading(false); return; }

      const { data: convs } = await supabase
        .from("conversations")
        .select("*")
        .eq("chatbot_id", cb.id)
        .order("updated_at", { ascending: false });

      if (!convs?.length) { setConversations([]); setLoading(false); return; }

      const convIds = convs.map(c => c.id);
      const { data: msgs } = await supabase
        .from("messages")
        .select("*")
        .in("conversation_id", convIds)
        .order("created_at", { ascending: true });

      const msgsByConv: Record<string, ConvMessage[]> = {};
      (msgs || []).forEach(m => {
        if (!msgsByConv[m.conversation_id]) msgsByConv[m.conversation_id] = [];
        msgsByConv[m.conversation_id].push(m);
      });

      const enriched: ConvItem[] = convs.map(c => ({
        ...c,
        messages: msgsByConv[c.id] || [],
      }));

      setConversations(enriched);
      if (enriched.length > 0) {
        setSelectedId(enriched[0].id);
        setSelectedMessages(enriched[0].messages);
      }
    } catch (e) {
      console.error("Load conversations error:", e);
    }
    setLoading(false);
  }

  function selectConversation(conv: ConvItem) {
    setSelectedId(conv.id);
    setSelectedMessages(conv.messages);
  }

  const selectedConv = conversations.find(c => c.id === selectedId);

  const filtered = conversations.filter(c => {
    if (!search) return true;
    const s = search.toLowerCase();
    return (c.customer_name || "").toLowerCase().includes(s) ||
      (c.customer_phone || "").toLowerCase().includes(s) ||
      c.messages.some(m => m.content.toLowerCase().includes(s));
  });

  if (loading) {
    return <div className="p-12 text-center text-muted-foreground">Loading conversations...</div>;
  }

  if (!conversations.length) {
    return (
      <Card className="rounded-2xl border-dashed">
        <CardContent className="p-16 text-center">
          <div className="w-16 h-16 rounded-2xl bg-muted flex items-center justify-center mx-auto mb-4">
            <MessageSquare className="h-7 w-7 text-muted-foreground" />
          </div>
          <p className="text-lg font-semibold mb-2">No conversations yet</p>
          <p className="text-sm text-muted-foreground max-w-sm mx-auto">Chats from your AI widget will appear here.</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="flex border rounded-2xl overflow-hidden bg-card h-[calc(100vh-18rem)]">
      {/* Conversation List */}
      <div className="w-[320px] border-r flex flex-col min-h-0">
        <div className="p-3 border-b flex-shrink-0">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input placeholder="Search conversations..." className="pl-9 rounded-xl border-0 bg-muted/60 text-sm h-9" value={search} onChange={e => setSearch(e.target.value)} />
          </div>
        </div>
        <div className="flex-1 overflow-y-auto min-h-0">
          {filtered.map(conv => (
            <button
              key={conv.id}
              onClick={() => selectConversation(conv)}
              className={`w-full text-left p-4 border-b border-border/40 hover:bg-muted/50 transition-colors ${selectedId === conv.id ? "bg-muted/70" : ""}`}
            >
              <div className="flex justify-between items-start mb-1">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary font-semibold text-xs flex-shrink-0">
                    {(conv.customer_name || "V").charAt(0).toUpperCase()}
                  </div>
                  <span className="font-medium text-sm truncate">{conv.customer_name || `Visitor ${conv.session_id.slice(0, 6)}`}</span>
                </div>
                {conv.appointment_id && (
                  <Badge className="text-[10px] bg-emerald-500/10 text-emerald-600 border-emerald-500/20 border ml-1 flex-shrink-0">Booked</Badge>
                )}
              </div>
              <div className="flex items-center gap-1.5 ml-[42px] text-xs text-muted-foreground">
                <span>{conv.messages.length} msgs</span>
                <span>·</span>
                <span>{new Date(conv.updated_at).toLocaleDateString("en-IN", { day: "2-digit", month: "short" })}</span>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Chat Detail */}
      <div className="flex-1 flex flex-col min-h-0">
        {selectedConv ? (
          <>
            <div className="p-4 border-b flex-shrink-0 bg-muted/20">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center text-primary font-semibold text-sm">
                    {(selectedConv.customer_name || "V").charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <p className="font-semibold text-sm">{selectedConv.customer_name || `Visitor ${selectedConv.session_id.slice(0, 6)}`}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {selectedConv.customer_phone || ""} {selectedConv.source_url ? `· ${selectedConv.source_url}` : ""}
                    </p>
                  </div>
                </div>
                {selectedConv.appointment_id && (
                  <Badge className="text-xs bg-emerald-500/10 text-emerald-600 border-emerald-500/20 border gap-1">
                    <CalendarCheck className="h-3 w-3" /> Booked
                  </Badge>
                )}
              </div>
            </div>

            <div className="flex-1 overflow-y-auto min-h-0 p-4 space-y-3">
              {selectedMessages.map(msg => (
                <div key={msg.id} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"} gap-2`}>
                  {msg.role !== "user" && (
                    <div className="flex-shrink-0 w-7 h-7 rounded-full bg-primary/10 flex items-center justify-center mt-0.5">
                      <Bot className="h-3.5 w-3.5 text-primary" />
                    </div>
                  )}
                  <div className={`max-w-[75%] px-4 py-2.5 rounded-2xl text-sm leading-relaxed ${msg.role === "user"
                    ? "bg-primary text-primary-foreground rounded-br-md"
                    : "bg-muted text-foreground rounded-bl-md"
                    }`}>
                    {msg.content}
                    <div className={`text-[10px] mt-1 ${msg.role === "user" ? "text-primary-foreground/50" : "text-muted-foreground"}`}>
                      {new Date(msg.created_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                    </div>
                  </div>
                  {msg.role === "user" && (
                    <div className="flex-shrink-0 w-7 h-7 rounded-full bg-foreground/10 flex items-center justify-center mt-0.5">
                      <User className="h-3.5 w-3.5 text-foreground" />
                    </div>
                  )}
                </div>
              ))}
              <div ref={messagesEndRef} />
            </div>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center text-muted-foreground text-sm">
            Select a conversation to view
          </div>
        )}
      </div>
    </div>
  );
}
