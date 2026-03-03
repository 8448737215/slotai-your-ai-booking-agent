import { useState, useEffect } from "react";
import { Bot, Plus, RefreshCw, Send, Loader2, Tag, HelpCircle, Sparkles, MessageSquare } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { useBusiness } from "@/hooks/use-business";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;
const SUPABASE_KEY = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

type Msg = { role: "user" | "assistant"; content: string };

export default function AIAgent() {
  const { business, chatbot, refetchChatbot } = useBusiness();
  const { toast } = useToast();
  const [sources, setSources] = useState<any[]>([]);
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [streaming, setStreaming] = useState(false);
  const [retraining, setRetraining] = useState(false);
  const [editingPrompt, setEditingPrompt] = useState(false);
  const [promptDraft, setPromptDraft] = useState("");

  // Progress state for retraining
  const [progress, setProgress] = useState({ percentage: 0, status: "idle", currentTitle: "" });

  // Parse website_analysis from chatbot
  const analysis: Record<string, any> = (chatbot as any)?.website_analysis || {};

  useEffect(() => {
    if (!chatbot) return;
    supabase
      .from("training_sources")
      .select("*")
      .eq("chatbot_id", chatbot.id)
      .then(({ data }) => setSources(data || []));

    setMessages([{
      role: "assistant",
      content: `Hi! I'm your AI agent for ${business?.name || "your business"}. Ask me anything to test my responses.`,
    }]);
  }, [chatbot, business]);

  // Poll progress during retraining
  useEffect(() => {
    if (!retraining || !chatbot) return;

    const poll = async () => {
      try {
        const { data: prog } = await supabase
          .from("scraping_progress")
          .select("*")
          .eq("chatbot_id", chatbot.id)
          .single();

        if (prog) {
          setProgress({
            percentage: prog.pages_scraped || 0,
            status: prog.status || "running",
            currentTitle: prog.current_title || ""
          });

          if (prog.status === "done" || prog.status === "error") {
            setRetraining(false);
            await refetchChatbot();
            const { data } = await supabase.from("training_sources").select("*").eq("chatbot_id", chatbot.id);
            if (data) setSources(data);
          }
        }
      } catch (e) {
        console.error("Poll error:", e);
      }
    };

    poll();
    const interval = setInterval(poll, 1500);
    return () => clearInterval(interval);
  }, [retraining, chatbot, refetchChatbot]);

  const sendMessage = async () => {
    if (!input.trim() || !chatbot || streaming) return;
    const userMsg: Msg = { role: "user", content: input };
    const allMsgs = [...messages, userMsg];
    setMessages(allMsgs);
    setInput("");
    setStreaming(true);

    let assistantText = "";
    const upsert = (chunk: string) => {
      assistantText += chunk;
      setMessages((prev) => {
        const last = prev[prev.length - 1];
        if (last?.role === "assistant" && prev.length === allMsgs.length + 1) {
          return prev.map((m, i) => i === prev.length - 1 ? { ...m, content: assistantText } : m);
        }
        return [...prev, { role: "assistant", content: assistantText }];
      });
    };

    try {
      const resp = await fetch(`${SUPABASE_URL}/functions/v1/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${SUPABASE_KEY}` },
        body: JSON.stringify({ chatbot_id: chatbot.id, messages: allMsgs.map((m) => ({ role: m.role, content: m.content })) }),
      });

      if (!resp.ok || !resp.body) throw new Error("Stream failed");
      const reader = resp.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        let idx;
        while ((idx = buffer.indexOf("\n")) !== -1) {
          let line = buffer.slice(0, idx);
          buffer = buffer.slice(idx + 1);
          if (line.endsWith("\r")) line = line.slice(0, -1);
          if (!line.startsWith("data: ")) continue;
          const jsonStr = line.slice(6).trim();
          if (jsonStr === "[DONE]") break;
          try {
            const parsed = JSON.parse(jsonStr);
            const content = parsed.choices?.[0]?.delta?.content;
            if (content) upsert(content);
          } catch { }
        }
      }
    } catch (e) {
      console.error(e);
      upsert("Sorry, I encountered an error. Please try again.");
    }
    setStreaming(false);
  };

  const retrain = async () => {
    if (!business || !chatbot) return;
    setRetraining(true);
    setProgress({ percentage: 0, status: "discovering", currentTitle: "🔍 Discovering pages..." });
    try {
      // Phase 1: Crawl + Analyze (stays under 150s edge function limit)
      const { error: err1 } = await supabase.functions.invoke("scrape-train", {
        body: { business_id: business.id, chatbot_id: chatbot.id, phase: "analyze" },
      });
      if (err1) throw err1;

      // Phase 2: Embed + Generate Prompt (stays under 150s limit)
      const { error: err2 } = await supabase.functions.invoke("scrape-train", {
        body: { business_id: business.id, chatbot_id: chatbot.id, phase: "train" },
      });
      if (err2) throw err2;

      toast({ title: "Training complete!", description: "Your AI agent has been retrained." });
    } catch (e: any) {
      toast({ title: "Training failed", description: e.message, variant: "destructive" });
      setRetraining(false);
    }
  };

  const savePrompt = async () => {
    if (!chatbot || !promptDraft.trim()) {
      setEditingPrompt(false);
      return;
    }
    const mergedPrompt = `${chatbot.system_prompt}\n\n## ADDITIONAL INSTRUCTIONS (added by owner):\n${promptDraft.trim()}`;
    await supabase.from("chatbots").update({ system_prompt: mergedPrompt }).eq("id", chatbot.id);
    await refetchChatbot();
    setEditingPrompt(false);
    setPromptDraft("");
    toast({ title: "Custom instructions added!" });
  };

  const typeIcon = (type: string) => {
    if (type === "url") return "🌐";
    if (type === "file") return "📄";
    return "📝";
  };

  const circumference = 2 * Math.PI * 24;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <h2 className="text-lg font-heading">AI Agent</h2>
        <Badge
          variant="outline"
          className={`gap-1.5 ${chatbot?.status === "ready" ? "text-green border-green/30"
            : chatbot?.status === "training" ? "text-amber border-amber/30"
              : "text-muted-foreground border-border"
            }`}
        >
          <span className={`h-2 w-2 rounded-full ${chatbot?.status === "ready" ? "bg-green animate-pulse-dot"
            : chatbot?.status === "training" ? "bg-amber animate-pulse"
              : "bg-muted-foreground"
            }`} />
          {chatbot?.status === "ready" ? "Ready" : chatbot?.status === "training" ? "Training..." : "Untrained"}
        </Badge>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        <div className="lg:col-span-3 space-y-6">
          {/* Website Analysis Grid */}
          {Object.keys(analysis).length > 0 && (
            <div className="space-y-4">
              <h3 className="text-base font-body flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-primary" /> Website Intelligence Extraction
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Business Info */}
                {(analysis.tagline || analysis.description || analysis.keywords?.length > 0) && (
                  <Card className="rounded-2xl border-primary/10 shadow-sm">
                    <CardHeader className="pb-2 pt-4 px-4">
                      <CardTitle className="text-sm font-medium flex items-center gap-2">
                        <MessageSquare className="h-3.5 w-3.5" /> Brand Identity
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="px-4 pb-4 space-y-3">
                      <div>
                        {analysis.tagline && <p className="font-semibold text-sm">{analysis.tagline}</p>}
                        {analysis.description && <p className="text-xs text-muted-foreground mt-1">{analysis.description}</p>}
                      </div>
                      <div className="flex flex-wrap gap-1.5 mt-2">
                        {analysis.tone && <Badge variant="secondary" className="text-[10px]">{analysis.tone} tone</Badge>}
                        {analysis.target_audience && <Badge variant="secondary" className="text-[10px]">Audience: {analysis.target_audience}</Badge>}
                      </div>
                      {analysis.keywords?.length > 0 && (
                        <div className="pt-2 border-t">
                          <p className="text-[10px] text-muted-foreground mb-1.5 uppercase font-semibold">Keywords</p>
                          <div className="flex flex-wrap gap-1">
                            {analysis.keywords.slice(0, 5).map((kw: string, i: number) => (
                              <span key={i} className="text-[10px] bg-muted px-1.5 py-0.5 rounded text-muted-foreground">{kw}</span>
                            ))}
                          </div>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                )}

                {/* Services & Offerings */}
                {analysis.services_detected?.length > 0 && (
                  <Card className="rounded-2xl border-primary/10 shadow-sm">
                    <CardHeader className="pb-2 pt-4 px-4">
                      <CardTitle className="text-sm font-medium flex items-center gap-2">
                        <Tag className="h-3.5 w-3.5" /> Detected Services
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="px-4 pb-4">
                      <div className="space-y-2">
                        {analysis.services_detected.slice(0, 4).map((s: any, i: number) => (
                          <div key={i} className="flex justify-between items-center bg-muted/50 rounded-lg p-2 text-xs">
                            <span className="font-medium truncate max-w-[140px]">{s.name}</span>
                            <div className="text-right flex space-x-2 text-muted-foreground">
                              {s.duration && <span>{s.duration}</span>}
                              {s.price && <span className="font-semibold text-foreground">{s.price}</span>}
                            </div>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                )}

                {/* USPs & Features */}
                {analysis.unique_selling_points?.length > 0 && (
                  <Card className="rounded-2xl shadow-sm">
                    <CardHeader className="pb-2 pt-4 px-4">
                      <CardTitle className="text-sm font-medium flex items-center gap-2">
                        <Sparkles className="h-3.5 w-3.5" /> Key Value Propositions
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="px-4 pb-4">
                      <ul className="space-y-2 text-xs">
                        {analysis.unique_selling_points.slice(0, 4).map((usp: string, i: number) => (
                          <li key={i} className="flex items-start gap-1.5">
                            <span className="text-green mt-0.5">•</span>
                            <span className="text-muted-foreground leading-relaxed">{usp}</span>
                          </li>
                        ))}
                      </ul>
                    </CardContent>
                  </Card>
                )}

                {/* Contact & Context */}
                {((analysis.contact && (analysis.contact.phone || analysis.contact.email)) || analysis.pricing_info) && (
                  <Card className="rounded-2xl shadow-sm">
                    <CardHeader className="pb-2 pt-4 px-4">
                      <CardTitle className="text-sm font-medium flex items-center gap-2">
                        <HelpCircle className="h-3.5 w-3.5" /> Business Context
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="px-4 pb-4 space-y-3">
                      {analysis.contact && (
                        <div className="text-xs space-y-1">
                          <p className="text-[10px] text-muted-foreground uppercase font-semibold">Contact Info</p>
                          {analysis.contact.phone && <p>📞 {analysis.contact.phone}</p>}
                          {analysis.contact.email && <p>✉️ {analysis.contact.email}</p>}
                          {analysis.contact.address && <p>📍 {analysis.contact.address}</p>}
                        </div>
                      )}
                      {analysis.pricing_info && (
                        <div className="text-xs border-t pt-2">
                          <p className="text-[10px] text-muted-foreground uppercase font-semibold mb-1">Pricing Overview</p>
                          <p className="text-muted-foreground">{analysis.pricing_info}</p>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                )}

                {/* FAQs Accordion */}
                {analysis.faqs?.length > 0 && (
                  <Card className="rounded-2xl md:col-span-2 shadow-sm">
                    <CardHeader className="pb-2 pt-4 px-4">
                      <CardTitle className="text-sm font-medium flex items-center gap-2">
                        <HelpCircle className="h-3.5 w-3.5" /> Generated FAQs ({analysis.faqs.length})
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="px-4 pb-4">
                      <Accordion type="single" collapsible className="w-full">
                        {analysis.faqs.map((faq: any, i: number) => (
                          <AccordionItem key={i} value={`faq-${i}`} className="border-b-0 border border-border/50 rounded-lg mb-2 px-3 overflow-hidden">
                            <AccordionTrigger className="text-xs py-2 hover:no-underline font-medium text-left">
                              {faq.question}
                            </AccordionTrigger>
                            <AccordionContent className="text-xs text-muted-foreground pb-2">
                              {faq.answer}
                            </AccordionContent>
                          </AccordionItem>
                        ))}
                      </Accordion>
                    </CardContent>
                  </Card>
                )}
              </div>
            </div>
          )}

          {/* Training Sources */}
          <Card className="rounded-2xl">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-base font-body">Training Sources</CardTitle>
              <Button size="sm" variant="outline" className="rounded-xl gap-1">
                <Plus className="h-3 w-3" /> Add New
              </Button>
            </CardHeader>
            <CardContent>
              {sources.length === 0 ? (
                <p className="text-sm text-muted-foreground py-4 text-center">
                  {chatbot?.status === "ready" ? "Sources trained from your website." : "No training sources yet."}
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="text-muted-foreground border-b">
                        <th className="text-left py-2 font-medium">Source</th>
                        <th className="text-left py-2 font-medium">Type</th>
                        <th className="text-left py-2 font-medium">Pages</th>
                        <th className="text-left py-2 font-medium">Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {sources.map((s) => (
                        <tr key={s.id} className="border-b last:border-0">
                          <td className="py-2.5 truncate max-w-[200px]">{s.source_url || s.file_name || "Text"}</td>
                          <td className="py-2.5">{typeIcon(s.type)} {s.type.toUpperCase()}</td>
                          <td className="py-2.5 text-muted-foreground">{s.pages_count || 0}</td>
                          <td className="py-2.5">
                            <Badge variant="secondary" className={s.status === "trained" ? "text-green bg-green/10" : "text-amber bg-amber/10"}>
                              {s.status === "trained" ? "✅" : "⏳"} {s.status}
                            </Badge>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </CardContent>
          </Card>

          {/* System Prompt Block (High Visibility) */}
          <Card className="rounded-2xl border-primary/20 bg-primary/5 shadow-md">
            <CardHeader className="pb-2">
              <CardTitle className="text-base font-body flex gap-2 items-center">
                <Bot className="h-4 w-4 text-primary" /> Core AI Instructions (System Prompt)
              </CardTitle>
            </CardHeader>
            <CardContent>
              {editingPrompt ? (
                <div className="space-y-3 animate-in fade-in zoom-in-95 duration-200">
                  <div className="bg-background rounded-xl p-4 text-xs text-muted-foreground font-mono leading-relaxed max-h-40 overflow-y-auto border border-border/50 relative group">
                    {chatbot?.system_prompt}
                  </div>
                  <Textarea value={promptDraft} onChange={(e) => setPromptDraft(e.target.value)} rows={5} placeholder="Type any additional rules, behaviors, or logic here to append to the system prompt..." className="rounded-xl font-mono text-xs leading-relaxed" />
                  <div className="flex gap-2">
                    <Button size="sm" onClick={savePrompt} className="rounded-xl shadow-sm">Save Instructions</Button>
                    <Button size="sm" variant="outline" onClick={() => { setEditingPrompt(false); setPromptDraft(""); }} className="rounded-xl bg-background">Cancel</Button>
                  </div>
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="bg-background rounded-xl p-4 text-xs text-muted-foreground font-mono leading-relaxed max-h-60 overflow-y-auto border border-border/50 relative group">
                    {retraining ? (
                      <div className="flex flex-col items-center justify-center py-6 text-muted font-medium">
                        <Sparkles className="h-6 w-6 text-primary animate-pulse mb-2" />
                        Generating fresh prompt...
                      </div>
                    ) : (
                      <>{chatbot?.system_prompt || "No system prompt generated yet. Retrain your AI agent."}</>
                    )}
                  </div>
                  <Button variant="outline" size="sm" className="rounded-xl bg-background/50 hover:bg-background" onClick={() => { setPromptDraft(""); setEditingPrompt(true); }} disabled={retraining}>
                    <Plus className="h-3.5 w-3.5 mr-1" /> Add Custom Instructions
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Training Control Center — Redesigned */}
          <Card className="rounded-2xl shadow-sm">
            <CardHeader className="pb-2">
              <CardTitle className="text-base font-body">Training Control Center</CardTitle>
            </CardHeader>
            <CardContent>
              {retraining ? (() => {
                const phases = [
                  { key: "discovering", label: "Discovering", icon: "🔍" },
                  { key: "crawling", label: "Crawling", icon: "📄" },
                  { key: "extracting", label: "Analyzing", icon: "🧠" },
                  { key: "embedding", label: "Embedding", icon: "📦" },
                  { key: "generating_prompt", label: "Generating AI", icon: "✨" },
                  { key: "done", label: "Complete", icon: "🎉" },
                ];
                const currentPhaseIdx = phases.findIndex(p => p.key === progress.status);
                const phasePct = Math.max(5, Math.round(((currentPhaseIdx + 1) / phases.length) * 100));

                return (
                  <div className="space-y-5 py-2">
                    {/* Progress bar */}
                    <div className="space-y-2">
                      <div className="flex justify-between items-center text-xs text-muted-foreground">
                        <span className="font-medium">
                          {progress.status === "crawling" ? `Crawling pages (${progress.percentage > 0 ? progress.percentage : "..."}%)` : phases[currentPhaseIdx]?.label || "Processing..."}
                        </span>
                        <span>{phasePct}%</span>
                      </div>
                      <div className="h-2 bg-muted rounded-full overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-primary to-green rounded-full transition-all duration-700 ease-out"
                          style={{ width: `${phasePct}%` }}
                        />
                      </div>
                    </div>

                    {/* Phase indicators */}
                    <div className="flex items-center justify-between gap-1">
                      {phases.map((p, i) => (
                        <div
                          key={p.key}
                          className={`flex flex-col items-center gap-1 flex-1 ${i <= currentPhaseIdx ? "opacity-100" : "opacity-30"}`}
                        >
                          <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm ${i < currentPhaseIdx ? "bg-green/10 text-green"
                            : i === currentPhaseIdx ? "bg-primary/10 animate-pulse"
                              : "bg-muted"
                            }`}>
                            {p.icon}
                          </div>
                          <span className="text-[9px] text-muted-foreground text-center leading-tight">{p.label}</span>
                        </div>
                      ))}
                    </div>

                    {/* Live status */}
                    <div className="bg-muted/50 rounded-xl p-3 space-y-2 border border-border/50">
                      <div className="flex items-center gap-2">
                        <div className="h-2 w-2 rounded-full bg-green animate-pulse" />
                        <span className="text-xs font-medium text-foreground">{progress.currentTitle || "Processing..."}</span>
                      </div>
                      {progress.status === "crawling" && (
                        <div className="flex items-center gap-4 text-xs text-muted-foreground">
                          <span>📄 Pages scraped: <strong className="text-foreground">{progress.percentage || 0}</strong></span>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })() : (
                <>
                  <div className="grid grid-cols-2 gap-4 text-sm mb-4">
                    <div><span className="text-muted-foreground block text-xs uppercase mb-1">Total Pages</span> <span className="font-medium">{chatbot?.total_pages || 0}</span></div>
                    <div><span className="text-muted-foreground block text-xs uppercase mb-1">Knowledge Chunks</span> <span className="font-medium">{chatbot?.total_chunks || 0}</span></div>
                    <div><span className="text-muted-foreground block text-xs uppercase mb-1">Last Trained</span> <span className="font-medium">{chatbot?.trained_at ? new Date(chatbot.trained_at).toLocaleString() : "Never"}</span></div>
                    <div><span className="text-muted-foreground block text-xs uppercase mb-1">AI Status</span> <span className="font-medium capitalize">{chatbot?.status || "untrained"}</span></div>
                  </div>
                  <Button variant="default" size="sm" className="rounded-xl gap-2 w-full max-w-[200px]" onClick={retrain} disabled={retraining}>
                    <RefreshCw className="h-4 w-4" /> Start Retraining
                  </Button>
                </>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Test Chat */}
        <div className="lg:col-span-2">
          <Card className="rounded-2xl sticky top-24">
            <CardHeader className="pb-2">
              <CardTitle className="text-base font-body flex items-center gap-2">
                <MessageSquare className="h-4 w-4" /> Test Your AI Agent
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="border rounded-xl h-80 flex flex-col">
                <div className="flex-1 overflow-y-auto p-3 space-y-3">
                  {messages.map((m, i) => (
                    <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
                      <div className={`max-w-[85%] px-3 py-2 rounded-xl text-sm ${m.role === "user" ? "bg-foreground text-primary-foreground" : "bg-muted text-foreground"
                        }`}>
                        {m.role === "assistant" && <Bot className="h-3 w-3 inline mr-1 opacity-60" />}
                        {m.content}
                      </div>
                    </div>
                  ))}
                  {streaming && messages[messages.length - 1]?.role !== "assistant" && (
                    <div className="flex justify-start">
                      <div className="bg-muted rounded-xl px-3 py-2">
                        <Loader2 className="h-4 w-4 animate-spin" />
                      </div>
                    </div>
                  )}
                </div>
                <div className="border-t p-2 flex gap-2">
                  <Input
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && sendMessage()}
                    placeholder="Type a test message..."
                    className="rounded-lg border-0 bg-muted text-sm"
                    disabled={streaming || chatbot?.status !== "ready"}
                  />
                  <Button size="icon" onClick={sendMessage} className="rounded-lg shrink-0" disabled={streaming || chatbot?.status !== "ready"}>
                    <Send className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
