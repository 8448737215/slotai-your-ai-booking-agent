import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { Search, Bot, User, MessageSquare, Loader2, Clock, Globe } from "lucide-react";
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
  source_url: string | null;
  status: string;
  created_at: string;
  updated_at: string;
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
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    loadConversations();
  }, [user]);

  async function loadConversations() {
    setLoading(true);
    try {
      // Get user's business → chatbot → conversations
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

      // Load messages for all conversations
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
      // Auto-select by session_id from query param, or first conversation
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
    <div className="grid grid-cols-1 lg:grid-cols-5 gap-0 border rounded-2xl overflow-hidden bg-card h-[calc(100vh-10rem)]">
      {/* Left — list */}
      <div className="lg:col-span-2 border-r flex flex-col">
        <div className="p-3 border-b">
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
            {["All", "Recent"].map(f => (
              <Button key={f} variant={filter === f ? "default" : "ghost"} size="sm" className="text-xs rounded-full h-7" onClick={() => setFilter(f)}>
                {f}
              </Button>
            ))}
          </div>
        </div>
        <div className="flex-1 overflow-y-auto">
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
                  <p className="font-medium text-sm">{c.customer_name || `Visitor ${c.session_id.slice(0, 8)}`}</p>
                  <span className="text-xs text-muted-foreground">{timeAgo(c.updated_at)}</span>
                </div>
                <p className="text-xs text-muted-foreground mt-1 truncate">"{firstUserMsg(c).slice(0, 60)}"</p>
                <div className="flex gap-2 mt-1.5">
                  <Badge variant="secondary" className="text-[10px]">
                    💬 {c.messages.length} messages
                  </Badge>
                  {c.source_url && (
                    <Badge variant="secondary" className="text-[10px] max-w-[140px] truncate">
                      🌐 {new URL(c.source_url).hostname}
                    </Badge>
                  )}
                </div>
              </button>
            ))
          )}
        </div>
      </div>

      {/* Right — conversation thread */}
      <div className="lg:col-span-3 flex flex-col">
        {selected ? (
          <>
            <div className="p-4 border-b">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-sm">
                    {selected.customer_name || `Visitor ${selected.session_id.slice(0, 8)}`}
                  </p>
                  <div className="flex items-center gap-2 mt-0.5">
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
                <Badge variant="secondary" className="text-xs">
                  {selected.messages.length} messages
                </Badge>
              </div>
            </div>
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {selected.messages.map(m => (
                <div key={m.id} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
                  <div className={`max-w-[80%] px-3 py-2 rounded-xl text-sm ${m.role === "user"
                    ? "bg-foreground text-primary-foreground"
                    : "bg-muted text-foreground"
                    }`}>
                    {m.role !== "user" && <Bot className="h-3 w-3 inline mr-1 opacity-60" />}
                    {m.content}
                    <div className={`text-[10px] mt-1 ${m.role === "user" ? "text-white/50" : "text-muted-foreground"}`}>
                      {new Date(m.created_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                    </div>
                  </div>
                </div>
              ))}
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
