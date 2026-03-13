import { useState, useEffect, useRef } from "react";
import { Search, Bot, User, MessageSquare, Loader2, Clock, Globe, Calendar, Phone } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";

interface Message {
  id: string;
  role: string;
  content: string;
  created_at: string;
}

interface Conversation {
  id: string;
  session_id: string;
  customer_name: string | null;
  customer_phone: string | null;
  source_url: string | null;
  status: string;
  created_at: string;
  updated_at: string;
  appointment_id: string | null;
  messages: Message[];
}

function timeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return `${days}d ago`;
}

export default function ChatHistory() {
  const { user } = useAuth();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [selected, setSelected] = useState<Conversation | null>(null);
  const [filter, setFilter] = useState("All");
  const [typeFilter, setTypeFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!user) return;
    loadConversations();
  }, [user]);

  // Auto-scroll to bottom when selected conversation changes
  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [selected]);

  async function loadConversations() {
    setLoading(true);
    try {
      const { data: biz } = await supabase
        .from("businesses")
        .select("id")
        .eq("user_id", user!.id)
        .order("updated_at", { ascending: false })
        .limit(1)
        .single();

      if (!biz) { setLoading(false); return; }

      const { data: cb } = await supabase
        .from("chatbots")
        .select("id")
        .eq("business_id", biz.id)
        .order("trained_at", { ascending: false, nullsFirst: false })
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

      const msgsByConv: Record<string, Message[]> = {};
      (msgs || []).forEach(m => {
        if (!msgsByConv[m.conversation_id]) msgsByConv[m.conversation_id] = [];
        msgsByConv[m.conversation_id].push(m);
      });

      const enriched: Conversation[] = convs.map(c => ({
        ...c,
        messages: msgsByConv[c.id] || [],
      }));

      setConversations(enriched);
      const sessionParam = new URLSearchParams(window.location.search).get("session");
      if (sessionParam) {
        const match = enriched.find(c => c.session_id === sessionParam);
        setSelected(match || enriched[0]);
      } else if (enriched.length > 0) {
        setSelected(enriched[0]);
      }
    } catch (e) {
      console.error("Load conversations failed:", e);
    }
    setLoading(false);
  }

  const filtered = conversations.filter(c => {
    if (search) {
      const lc = search.toLowerCase();
      const hasMatch = c.messages.some(m => m.content.toLowerCase().includes(lc))
        || (c.customer_name || "").toLowerCase().includes(lc)
        || (c.session_id || "").toLowerCase().includes(lc);
      if (!hasMatch) return false;
    }
    if (typeFilter === "chat" && (c as any).conversation_type === "voice") return false;
    if (typeFilter === "voice" && (c as any).conversation_type !== "voice") return false;
    if (filter === "Booked") return !!c.appointment_id;
    if (filter === "Recent") {
      const hrs24 = Date.now() - 24 * 60 * 60 * 1000;
      return new Date(c.updated_at).getTime() > hrs24;
    }
    return true;
  });

  const firstUserMsg = (c: Conversation) =>
    c.messages.find(m => m.role === "user")?.content || "No messages yet";

  if (loading) {
    return (
      <div className="flex items-center justify-center h-[calc(100vh-10rem)]">
        <div className="text-center space-y-3">
          <Loader2 className="h-8 w-8 animate-spin mx-auto text-muted-foreground" />
          <p className="text-sm text-muted-foreground">Loading conversations...</p>
        </div>
      </div>
    );
  }

  if (!conversations.length) {
    return (
      <div className="flex items-center justify-center h-[calc(100vh-10rem)]">
        <div className="text-center space-y-3 max-w-sm">
          <div className="mx-auto w-16 h-16 bg-muted rounded-full flex items-center justify-center">
            <MessageSquare className="h-8 w-8 text-muted-foreground" />
          </div>
          <h3 className="font-semibold text-lg">No conversations yet</h3>
          <p className="text-sm text-muted-foreground">
            When visitors chat with your AI agent on your website, their conversations will appear here.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex border rounded-2xl overflow-hidden bg-card h-[calc(100vh-10rem)]">
      {/* Left — list */}
      <div className="w-full lg:w-[340px] border-r flex flex-col min-h-0">
        <div className="p-3 border-b flex-shrink-0">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search conversations..."
              className="pl-9 rounded-lg border-0 bg-muted text-sm"
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>
          <div className="flex gap-1 mt-2">
            {["All", "Recent", "Booked"].map(f => (
              <Button key={f} variant={filter === f ? "default" : "ghost"} size="sm" className="text-xs rounded-full h-7" onClick={() => setFilter(f)}>
                {f}
              </Button>
            ))}
            <div className="w-px bg-border mx-1" />
            {[{k:"all",l:"All Types"},{k:"chat",l:"💬 Chat"},{k:"voice",l:"📞 Voice"}].map(t => (
              <Button key={t.k} variant={typeFilter === t.k ? "secondary" : "ghost"} size="sm" className="text-xs rounded-full h-7" onClick={() => setTypeFilter(t.k)}>
                {t.l}
              </Button>
            ))}
          </div>
        </div>
        <div className="flex-1 overflow-y-auto min-h-0">
          {filtered.length === 0 ? (
            <div className="p-6 text-center text-sm text-muted-foreground">No conversations match your filter.</div>
          ) : (
            filtered.map(c => (
              <button
                key={c.id}
                onClick={() => setSelected(c)}
                className={`w-full text-left p-4 border-b hover:bg-muted/50 transition-colors ${selected?.id === c.id ? "bg-muted" : ""}`}
              >
                <div className="flex justify-between items-start">
                  <p className="font-medium text-sm flex items-center gap-1.5">
                    {(c as any).conversation_type === "voice" ? <Phone className="h-3.5 w-3.5 text-green-500" /> : null}
                    {c.customer_name || `Visitor ${c.session_id.slice(0, 8)}`}
                  </p>
                  <span className="text-xs text-muted-foreground">{timeAgo(c.updated_at)}</span>
                </div>
                <p className="text-xs text-muted-foreground mt-1 truncate">"{firstUserMsg(c).slice(0, 60)}"</p>
                <div className="flex gap-2 mt-1.5 flex-wrap">
                  <Badge variant="secondary" className="text-[10px]">
                    💬 {c.messages.length} msgs
                  </Badge>
                  {c.appointment_id && (
                    <Badge className="text-[10px] bg-green-500/15 text-green-600 border-0">
                      ✅ Booked
                    </Badge>
                  )}
                  {c.source_url && (
                    <Badge variant="secondary" className="text-[10px] max-w-[120px] truncate">
                      🌐 {(() => { try { return new URL(c.source_url).hostname; } catch { return c.source_url; } })()}
                    </Badge>
                  )}
                </div>
              </button>
            ))
          )}
        </div>
      </div>

      {/* Right — conversation thread */}
      <div className="hidden lg:flex flex-1 flex-col min-h-0">
        {selected ? (
          <>
            {/* Header — fixed */}
            <div className="p-4 border-b flex-shrink-0">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-sm">
                    {selected.customer_name || `Visitor ${selected.session_id.slice(0, 8)}`}
                  </p>
                  <div className="flex items-center gap-3 mt-0.5 flex-wrap">
                    {selected.customer_phone && (
                      <span className="text-xs text-muted-foreground">📞 {selected.customer_phone}</span>
                    )}
                    {selected.source_url && (
                      <span className="text-xs text-muted-foreground flex items-center gap-1">
                        <Globe className="h-3 w-3" /> {selected.source_url}
                      </span>
                    )}
                    <span className="text-xs text-muted-foreground flex items-center gap-1">
                      <Clock className="h-3 w-3" /> {new Date(selected.created_at).toLocaleDateString()} {new Date(selected.created_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {selected.appointment_id && (
                    <Badge className="text-xs bg-green-500/15 text-green-600 border-0">
                      <Calendar className="h-3 w-3 mr-1" /> Booked
                    </Badge>
                  )}
                  <Badge variant="secondary" className="text-xs">
                    {selected.messages.length} messages
                  </Badge>
                </div>
              </div>
            </div>

            {/* Messages — SCROLLABLE with min-h-0 fix */}
            <div className="flex-1 overflow-y-auto min-h-0 p-4 space-y-3">
              {selected.messages.map(m => (
                <div key={m.id} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"} gap-2`}>
                  {m.role !== "user" && (
                    <div className="flex-shrink-0 w-7 h-7 rounded-lg bg-primary/10 flex items-center justify-center mt-0.5">
                      <Bot className="h-3.5 w-3.5 text-primary" />
                    </div>
                  )}
                  <div className={`max-w-[75%] px-3.5 py-2.5 rounded-2xl text-sm leading-relaxed ${m.role === "user"
                    ? "bg-foreground text-primary-foreground rounded-br-md"
                    : "bg-muted text-foreground rounded-bl-md"
                    }`}>
                    {m.content}
                    <div className={`text-[10px] mt-1 ${m.role === "user" ? "text-white/50" : "text-muted-foreground"}`}>
                      {new Date(m.created_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                    </div>
                  </div>
                  {m.role === "user" && (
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
