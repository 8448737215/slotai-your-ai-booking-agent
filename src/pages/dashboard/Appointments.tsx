import { useEffect, useState, useCallback, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { Calendar, MoreHorizontal, RefreshCw, Search, MessageSquare, Bot, User } from "lucide-react";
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
      <Tabs defaultValue="bookings" className="w-full">
        <TabsList className="rounded-xl">
          <TabsTrigger value="bookings" className="rounded-lg gap-1.5">
            <Calendar className="h-4 w-4" /> Bookings
          </TabsTrigger>
          <TabsTrigger value="conversations" className="rounded-lg gap-1.5">
            <MessageSquare className="h-4 w-4" /> Conversations
          </TabsTrigger>
        </TabsList>

        <TabsContent value="bookings" className="mt-4">
          <BookingsView />
        </TabsContent>

        <TabsContent value="conversations" className="mt-4">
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
    if (error) console.error("Fetch appointments error:", error);
    setAppointments((data as Appointment[]) || []);
    setLoading(false);
  }, [business?.id, filter]);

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
      a.service_name?.toLowerCase().includes(s)
    );
  });

  const formatDate = (date: string) => {
    try {
      return new Date(date).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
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
    <>
      <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
        <div className="flex items-center gap-2">
          {(["all", "confirmed", "cancelled"] as const).map((f) => (
            <Button key={f} variant={filter === f ? "default" : "outline"} size="sm" className="rounded-xl capitalize" onClick={() => setFilter(f)}>
              {f}
            </Button>
          ))}
        </div>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-2 bg-muted rounded-lg px-3 py-1.5">
            <Search className="h-4 w-4 text-muted-foreground" />
            <input placeholder="Search bookings..." value={search} onChange={(e) => setSearch(e.target.value)} className="bg-transparent text-sm outline-none w-40 placeholder:text-muted-foreground" />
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
              <p className="text-sm text-muted-foreground">Your AI agent will fill this up! Bookings made through the chatbot will appear here.</p>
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
                    <tr key={a.id} className="border-b last:border-0 hover:bg-muted/50 cursor-pointer" onClick={() => setDetail(a)}>
                      <td className="p-4">
                        <p className="font-medium">{a.customer_name}</p>
                        <p className="text-xs text-muted-foreground">{a.customer_phone || a.customer_email || "—"}</p>
                      </td>
                      <td className="p-4">{a.service_name || "—"}</td>
                      <td className="p-4 text-muted-foreground">{formatDate(a.appointment_date)} · {formatTime(a.appointment_time)}</td>
                      <td className="p-4">
                        <span className="text-xs">{a.source === "chat" ? "💬 Chat" : a.source === "call" ? "📞 Call" : a.source || "—"}</span>
                      </td>
                      <td className="p-4">
                        <Badge variant="secondary" className={
                          a.status === "confirmed" ? "bg-green-500/10 text-green-600"
                            : a.status === "cancelled" ? "bg-destructive/10 text-destructive"
                              : "bg-amber-500/10 text-amber-600"
                        }>
                          {a.status === "confirmed" ? "✅" : a.status === "cancelled" ? "❌" : "⏳"} {a.status}
                        </Badge>
                      </td>
                      <td className="p-4"><MoreHorizontal className="h-4 w-4 text-muted-foreground" /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      <Sheet open={!!detail} onOpenChange={() => setDetail(null)}>
        <SheetContent className="w-full sm:max-w-md">
          <SheetHeader><SheetTitle className="font-heading">Appointment Details</SheetTitle></SheetHeader>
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
                  <Button variant="outline" size="sm" className="rounded-xl gap-1" onClick={() => navigate(`/dashboard/chats?session=${detail.session_id}`)}>
                    <MessageSquare className="h-4 w-4" /> View Chat History
                  </Button>
                )}
                {detail.status === "confirmed" && (
                  <Button variant="outline" size="sm" className="rounded-xl text-destructive" onClick={() => cancelAppointment(detail.id)}>
                    Cancel Appointment
                  </Button>
                )}
              </div>
            </div>
          )}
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

      // Get message counts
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
      <div className="p-12 text-center">
        <MessageSquare className="h-10 w-10 mx-auto text-muted-foreground mb-3" />
        <p className="text-lg font-medium mb-1">No conversations yet</p>
        <p className="text-sm text-muted-foreground">Chats from your AI widget will appear here.</p>
      </div>
    );
  }

  return (
    <div className="flex border rounded-2xl overflow-hidden bg-card h-[calc(100vh-16rem)]">
      {/* Conversation List */}
      <div className="w-[300px] border-r flex flex-col min-h-0">
        <div className="p-3 border-b flex-shrink-0">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input placeholder="Search..." className="pl-9 rounded-lg border-0 bg-muted text-sm" value={search} onChange={e => setSearch(e.target.value)} />
          </div>
        </div>
        <div className="flex-1 overflow-y-auto min-h-0">
          {filtered.map(conv => (
            <button
              key={conv.id}
              onClick={() => selectConversation(conv)}
              className={`w-full text-left p-3 border-b hover:bg-muted/50 transition-colors ${selectedId === conv.id ? "bg-muted" : ""}`}
            >
              <div className="flex justify-between items-start">
                <span className="font-medium text-sm truncate">{conv.customer_name || `Visitor ${conv.session_id.slice(0, 8)}`}</span>
                {conv.appointment_id && (
                  <Badge className="text-[10px] bg-green-500/15 text-green-600 border-0 ml-1 flex-shrink-0">Booked</Badge>
                )}
              </div>
              <div className="flex items-center gap-1 mt-0.5 text-xs text-muted-foreground">
                {conv.customer_phone && <span>{conv.customer_phone}</span>}
                {conv.customer_phone && <span>·</span>}
                <span>{conv.messages.length} msgs</span>
              </div>
              <p className="text-[11px] text-muted-foreground mt-1">
                {new Date(conv.updated_at).toLocaleDateString("en-IN", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" })}
              </p>
            </button>
          ))}
        </div>
      </div>

      {/* Chat Detail */}
      <div className="flex-1 flex flex-col min-h-0">
        {selectedConv ? (
          <>
            {/* Header */}
            <div className="p-4 border-b flex-shrink-0">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-sm">{selectedConv.customer_name || `Visitor ${selectedConv.session_id.slice(0, 8)}`}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {selectedConv.customer_phone || ""} {selectedConv.source_url ? `· ${selectedConv.source_url}` : ""}
                  </p>
                </div>
                {selectedConv.appointment_id && (
                  <Badge className="text-xs bg-green-500/15 text-green-600 border-0">
                    <Calendar className="h-3 w-3 mr-1" /> Booked
                  </Badge>
                )}
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto min-h-0 p-4 space-y-3">
              {selectedMessages.map(msg => (
                <div key={msg.id} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"} gap-2`}>
                  {msg.role !== "user" && (
                    <div className="flex-shrink-0 w-7 h-7 rounded-lg bg-primary/10 flex items-center justify-center mt-0.5">
                      <Bot className="h-3.5 w-3.5 text-primary" />
                    </div>
                  )}
                  <div className={`max-w-[75%] px-3.5 py-2.5 rounded-2xl text-sm leading-relaxed ${msg.role === "user"
                    ? "bg-foreground text-primary-foreground rounded-br-md"
                    : "bg-muted text-foreground rounded-bl-md"
                    }`}>
                    {msg.content}
                    <div className={`text-[10px] mt-1 ${msg.role === "user" ? "text-white/50" : "text-muted-foreground"}`}>
                      {new Date(msg.created_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                    </div>
                  </div>
                  {msg.role === "user" && (
                    <div className="flex-shrink-0 w-7 h-7 rounded-lg bg-foreground/10 flex items-center justify-center mt-0.5">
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
