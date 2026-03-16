import { useState, useEffect, useRef } from "react";
import { Search, Bot, User, MessageSquare, Loader2, Clock, Globe, Calendar, Phone, ChevronLeft, MoreHorizontal } from "lucide-react";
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

const VALID_CHARS = ["salon", "doctor", "hotel", "chef", "fitness", "realestate", "spa", "auto", "education", "dental"];
const CHAR_ALIASES: Record<string, string> = { "default": "salon", "stylist": "salon", "concierge": "hotel", "agent": "realestate", "trainer": "fitness", "teacher": "education" };

function resolveChar(id?: string | null) {
  if (!id) return "salon";
  const normalized = id.toLowerCase().trim();
  if (VALID_CHARS.includes(normalized)) return normalized;
  if (CHAR_ALIASES[normalized]) return CHAR_ALIASES[normalized];
  return "salon";
}

function getBotAvatar(botInfo: { character: string | null; avatarUrl: string | null }) {
  if (botInfo.avatarUrl) return botInfo.avatarUrl;
  return `${import.meta.env.VITE_SUPABASE_URL}/storage/v1/object/public/characters/${resolveChar(botInfo.character)}.png`;
}

export default function ChatHistory() {
  const { user } = useAuth();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [selected, setSelected] = useState<Conversation | null>(null);
  const [filter, setFilter] = useState("All");
  const [typeFilter, setTypeFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [showThreadMobile, setShowThreadMobile] = useState(false);
  const [botInfo, setBotInfo] = useState<{ character: string | null; avatarUrl: string | null }>({ character: "salon", avatarUrl: null });
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!user) return;
    loadConversations();
  }, [user]);

  // Auto-scroll to bottom when selected conversation changes
  useEffect(() => {
    if (messagesEndRef.current && showThreadMobile) {
      setTimeout(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
      }, 100);
    }
  }, [selected, showThreadMobile]);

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
        .select("id, bot_character, bot_avatar_url")
        .eq("business_id", biz.id)
        .order("trained_at", { ascending: false, nullsFirst: false })
        .limit(1)
        .single();

      if (!cb) { setLoading(false); return; }
      setBotInfo({ character: cb.bot_character, avatarUrl: cb.bot_avatar_url });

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
        if (match) {
           setSelected(match);
           // If loaded on mobile via link, might want to show thread automatically
           if (window.innerWidth < 1024) setShowThreadMobile(true);
        } else {
           setSelected(enriched[0]);
        }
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
      <div className="flex items-center justify-center h-[calc(100vh-8rem)] min-h-[400px]">
        <div className="text-center space-y-4">
          <div className="relative w-12 h-12 mx-auto">
            <div className="absolute inset-0 rounded-full border-t-2 border-primary animate-spin"></div>
            <div className="absolute inset-2 rounded-full border-r-2 border-primary/50 animate-spin" style={{ animationDuration: '1.5s' }}></div>
          </div>
          <p className="text-sm text-muted-foreground font-medium animate-pulse">Loading conversations...</p>
        </div>
      </div>
    );
  }

  if (!conversations.length) {
    return (
      <div className="flex items-center justify-center h-[calc(100vh-8rem)] min-h-[500px] border rounded-2xl bg-card shadow-sm">
        <div className="text-center space-y-4 max-w-md p-8">
          <div className="mx-auto w-20 h-20 bg-primary/5 rounded-full flex items-center justify-center mb-6 ring-8 ring-primary/5">
            <MessageSquare className="h-10 w-10 text-primary/60" />
          </div>
          <h3 className="font-semibold text-xl text-foreground">No conversations yet</h3>
          <p className="text-muted-foreground leading-relaxed">
            When visitors chat with your AI agent or call your business, their conversations will automatically appear here in real-time.
          </p>
        </div>
      </div>
    );
  }

  return (
    <Card className="flex border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden bg-background shadow-sm h-[calc(100vh-8rem)] min-h-[600px]">
      {/* Left — list */}
      <div className={`w-full lg:w-[380px] border-r border-slate-200 dark:border-slate-800 flex-col min-h-0 bg-background/50 ${showThreadMobile ? "hidden lg:flex" : "flex"}`}>
        <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex-shrink-0 bg-background/95 backdrop-blur z-10">
          <div className="relative mb-3">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search conversations..."
              className="pl-9 h-10 rounded-xl bg-muted/60 border-transparent focus-visible:bg-background focus-visible:ring-primary/20 hover:bg-muted/80 transition-all text-sm"
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>
          
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-hide">
            {["All", "Recent", "Booked"].map(f => (
              <Button 
                key={f} 
                variant={filter === f ? "default" : "outline"} 
                size="sm" 
                className={`text-xs rounded-full h-7 px-3 flex-shrink-0 ${filter !== f ? "bg-transparent border-dashed text-muted-foreground hover:text-foreground" : "shadow-sm"}`}
                onClick={() => setFilter(f)}
              >
                {f}
              </Button>
            ))}
            <div className="w-px h-4 bg-border mx-1 flex-shrink-0" />
            {[{k:"all",l:"All"},{k:"chat",l:"💬 Chat"},{k:"voice",l:"📞 Voice"}].map(t => (
              <Button 
                key={t.k} 
                variant={typeFilter === t.k ? "secondary" : "ghost"} 
                size="sm" 
                className={`text-xs rounded-full h-7 px-3 flex-shrink-0 ${typeFilter === t.k ? "bg-primary/10 text-primary font-medium" : "text-muted-foreground hover:text-foreground"}`}
                onClick={() => setTypeFilter(t.k)}
              >
                {t.l}
              </Button>
            ))}
          </div>
        </div>
        
        <div className="flex-1 overflow-y-auto min-h-0 bg-slate-50/30 dark:bg-slate-900/10">
          {filtered.length === 0 ? (
            <div className="p-8 text-center text-sm text-muted-foreground flex flex-col items-center">
              <Search className="h-8 w-8 mb-3 opacity-20" />
              <p>No conversations match your filter.</p>
            </div>
          ) : (
            <div className="p-2 space-y-1">
              {filtered.map(c => {
                const isSelected = selected?.id === c.id;
                const isVoice = (c as any).conversation_type === "voice";
                
                return (
                  <button
                    key={c.id}
                    onClick={() => { setSelected(c); setShowThreadMobile(true); }}
                    className={`w-full text-left p-3.5 rounded-xl transition-all duration-200 border border-transparent
                      ${isSelected 
                        ? "bg-white dark:bg-slate-800 shadow-sm border-slate-200 dark:border-slate-700 ring-1 ring-primary/5" 
                        : "hover:bg-black/5 dark:hover:bg-white/5 active:scale-[0.98]"
                      }`}
                  >
                    <div className="flex justify-between items-start mb-1">
                      <p className={`font-semibold text-[15px] flex items-center gap-2 ${isSelected ? "text-primary" : "text-foreground"}`}>
                        {isVoice ? (
                          <span className="flex items-center justify-center w-6 h-6 rounded-full bg-emerald-100 dark:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400">
                            <Phone className="h-3.5 w-3.5" />
                          </span>
                        ) : (
                          <span className="flex items-center justify-center w-6 h-6 rounded-full bg-blue-100 dark:bg-blue-500/20 text-blue-600 dark:text-blue-400">
                            <MessageSquare className="h-3.5 w-3.5" />
                          </span>
                        )}
                        <span className="truncate max-w-[140px]">
                          {c.customer_name || `Visitor ${c.session_id.slice(0, 5)}`}
                        </span>
                      </p>
                      <span className={`text-[11px] font-medium ${isSelected ? "text-primary/70" : "text-muted-foreground"}`}>
                        {timeAgo(c.updated_at)}
                      </span>
                    </div>
                    
                    <p className={`text-[13px] leading-relaxed line-clamp-2 pr-2 mb-2 ${isSelected ? "text-foreground/80" : "text-muted-foreground"}`}>
                      {firstUserMsg(c)}
                    </p>
                    
                    <div className="flex gap-1.5 flex-wrap items-center mt-auto">
                      <div className="flex items-center text-[10px] font-medium px-2 py-0.5 rounded-md bg-secondary/60 text-secondary-foreground">
                        {c.messages.length} msgs
                      </div>
                      {c.appointment_id && (
                        <div className="flex items-center text-[10px] font-medium px-2 py-0.5 rounded-md bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                          <Calendar className="h-3 w-3 mr-1" />
                          Booked
                        </div>
                      )}
                      {c.source_url && !c.appointment_id && (
                        <div className="flex items-center text-[10px] text-muted-foreground truncate max-w-[100px]">
                          <Globe className="h-3 w-3 mr-1 opacity-50" />
                          {(() => { try { return new URL(c.source_url).hostname.replace('www.', ''); } catch { return c.source_url; } })()}
                        </div>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Right — conversation thread */}
      <div className={`flex-1 flex-col min-h-0 bg-slate-50/50 dark:bg-[#0A0A0A] ${showThreadMobile ? "flex" : "hidden lg:flex"}`}>
        {selected ? (
          <>
            {/* Header — fixed */}
            <div className="h-[73px] px-4 border-b border-slate-200 dark:border-slate-800 flex-shrink-0 bg-background/95 backdrop-blur-md flex items-center justify-between shadow-sm z-10">
              <div className="flex items-center gap-3 overflow-hidden">
                <Button 
                  variant="ghost" 
                  size="icon" 
                  className="lg:hidden flex-shrink-0 -ml-2 hover:bg-muted"
                  onClick={() => setShowThreadMobile(false)}
                >
                  <ChevronLeft className="h-5 w-5" />
                </Button>
                
                <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-primary/20 to-primary/5 flex items-center justify-center flex-shrink-0 ring-1 ring-border">
                  <User className="h-5 w-5 text-primary" />
                </div>
                
                <div className="min-w-0">
                  <h2 className="font-semibold text-[15px] truncate text-foreground flex items-center gap-2">
                    {selected.customer_name || `Anonymous Visitor`}
                    {selected.appointment_id && (
                      <Badge className="h-5 px-1.5 text-[10px] uppercase tracking-wider bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/25 border-0 font-bold">
                        Lead
                      </Badge>
                    )}
                  </h2>
                  <div className="flex items-center gap-2.5 mt-0.5 text-xs text-muted-foreground truncate">
                    {selected.customer_phone && (
                      <span className="flex items-center gap-1 font-medium text-foreground/70">
                        <Phone className="h-3 w-3" /> {selected.customer_phone}
                      </span>
                    )}
                    <span className="flex items-center gap-1">
                      <Clock className="h-3 w-3 opacity-70" /> 
                      {new Date(selected.created_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric'})} at {new Date(selected.created_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 flex-shrink-0 ml-4">
                {selected.source_url && (
                  <Button variant="outline" size="sm" className="hidden md:flex h-8 text-xs border-dashed text-muted-foreground hover:text-foreground" asChild>
                    <a href={selected.source_url} target="_blank" rel="noopener noreferrer">
                      <Globe className="h-3.5 w-3.5 mr-1.5" />
                      View Source
                    </a>
                  </Button>
                )}
                <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground">
                  <MoreHorizontal className="h-4 w-4" />
                </Button>
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto min-h-0 p-4 sm:p-6 space-y-6">
              {/* Date divider bubble */}
              <div className="flex justify-center mb-6">
                <span className="text-[10px] font-medium uppercase tracking-wider px-3 py-1 rounded-full bg-slate-200/50 dark:bg-slate-800/50 text-muted-foreground">
                  Conversation Started
                </span>
              </div>

              {selected.messages.map((m, i) => {
                const isUser = m.role === "user";
                const isSystem = m.role === "system";
                
                // Group consecutive messages
                const prevMsg = i > 0 ? selected.messages[i - 1] : null;
                const showAvatar = !prevMsg || prevMsg.role !== m.role;

                if (isSystem) {
                  return (
                    <div key={m.id} className="flex justify-center my-4">
                      <span className="text-[11px] px-3 py-1 rounded-md bg-muted/50 text-muted-foreground border border-border/50 max-w-[80%] text-center">
                        {m.content}
                      </span>
                    </div>
                  );
                }

                return (
                  <div key={m.id} className={`flex ${isUser ? "justify-end" : "justify-start"} gap-3 group`}>
                    
                    {!isUser && (
                      <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center overflow-hidden border border-slate-200 dark:border-slate-800 ${showAvatar ? 'shadow-sm bg-white' : 'invisible'}`}>
                        <img src={getBotAvatar(botInfo)} alt="AI" className="w-full h-full object-cover" />
                      </div>
                    )}
                    
                    <div className={`relative flex flex-col ${isUser ? "items-end" : "items-start"} max-w-[85%] sm:max-w-[75%]`}>
                      <div className={`px-4 py-2.5 text-[14.5px] leading-relaxed sm:text-[15px]
                        ${isUser 
                          ? "bg-primary text-primary-foreground rounded-2xl rounded-tr-sm shadow-sm" 
                          : "bg-white dark:bg-[#1A1A1A] text-foreground border border-slate-200 dark:border-slate-800 rounded-2xl rounded-tl-sm shadow-sm"
                        }`}>
                        {m.content}
                      </div>
                      
                      <div className={`text-[10px] mt-1.5 font-medium opacity-0 group-hover:opacity-100 transition-opacity ${isUser ? "text-right text-muted-foreground pr-1" : "text-left text-muted-foreground pl-1"}`}>
                        {new Date(m.created_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                      </div>
                    </div>
                    
                    {isUser && (
                      <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${showAvatar ? 'bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-300 shadow-sm' : 'invisible'}`}>
                        <User className="h-4 w-4" />
                      </div>
                    )}
                  </div>
                );
              })}
              <div ref={messagesEndRef} className="h-4" />
            </div>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-muted-foreground">
             <div className="w-16 h-16 rounded-full bg-muted/50 flex items-center justify-center mb-4">
               <MessageSquare className="h-8 w-8 opacity-50" />
             </div>
             <p className="font-medium">Select a conversation</p>
             <p className="text-xs opacity-70 mt-1">Chat details will appear here</p>
          </div>
        )}
      </div>
    </Card>
  );
}
