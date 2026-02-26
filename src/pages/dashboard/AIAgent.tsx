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
          } catch {}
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
    try {
      const { error } = await supabase.functions.invoke("scrape-train", {
        body: { business_id: business.id, chatbot_id: chatbot.id },
      });
      if (error) throw error;
      toast({ title: "Retraining complete!", description: "Your AI has been updated with fresh website data." });
      await refetchChatbot();
      const { data } = await supabase.from("training_sources").select("*").eq("chatbot_id", chatbot.id);
      setSources(data || []);
    } catch (e: any) {
      toast({ title: "Retrain failed", description: e.message, variant: "destructive" });
    }
    setRetraining(false);
  };

  const savePrompt = async () => {
    if (!chatbot) return;
    await supabase.from("chatbots").update({ system_prompt: promptDraft }).eq("id", chatbot.id);
    await refetchChatbot();
    setEditingPrompt(false);
    toast({ title: "System prompt updated" });
  };

  const typeIcon = (type: string) => {
    if (type === "url") return "🌐";
    if (type === "file") return "📄";
    return "📝";
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <h2 className="text-lg font-heading">AI Agent</h2>
        <Badge
          variant="outline"
          className={`gap-1.5 ${
            chatbot?.status === "ready" ? "text-green border-green/30"
              : chatbot?.status === "training" ? "text-amber border-amber/30"
              : "text-muted-foreground border-border"
          }`}
        >
          <span className={`h-2 w-2 rounded-full ${
            chatbot?.status === "ready" ? "bg-green animate-pulse-dot"
              : chatbot?.status === "training" ? "bg-amber animate-pulse"
              : "bg-muted-foreground"
          }`} />
          {chatbot?.status === "ready" ? "Ready" : chatbot?.status === "training" ? "Training..." : "Untrained"}
        </Badge>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        <div className="lg:col-span-3 space-y-6">
          {/* Website Analysis */}
          {Object.keys(analysis).length > 0 && (
            <Card className="rounded-2xl">
              <CardHeader className="pb-2">
                <CardTitle className="text-base font-body flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-primary" /> Website Intelligence
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Business Summary */}
                {(analysis.tagline || analysis.description) && (
                  <div className="bg-muted rounded-xl p-3 text-sm">
                    {analysis.tagline && <p className="font-medium">{analysis.tagline}</p>}
                    {analysis.description && <p className="text-muted-foreground mt-1">{analysis.description}</p>}
                    {analysis.tone && (
                      <Badge variant="secondary" className="mt-2">{analysis.tone} tone</Badge>
                    )}
                    {analysis.target_audience && (
                      <Badge variant="secondary" className="mt-2 ml-1">Audience: {analysis.target_audience}</Badge>
                    )}
                  </div>
                )}

                {/* Keywords */}
                {analysis.keywords?.length > 0 && (
                  <div>
                    <p className="text-xs font-medium text-muted-foreground mb-2 flex items-center gap-1">
                      <Tag className="h-3 w-3" /> Detected Keywords
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {analysis.keywords.map((kw: string, i: number) => (
                        <Badge key={i} variant="outline" className="text-xs rounded-full">{kw}</Badge>
                      ))}
                    </div>
                  </div>
                )}

                {/* Suggested Keywords */}
                {analysis.suggested_keywords?.length > 0 && (
                  <div>
                    <p className="text-xs font-medium text-muted-foreground mb-2">💡 Suggested Keywords (SEO)</p>
                    <div className="flex flex-wrap gap-1.5">
                      {analysis.suggested_keywords.map((kw: string, i: number) => (
                        <Badge key={i} variant="secondary" className="text-xs rounded-full bg-primary/10">{kw}</Badge>
                      ))}
                    </div>
                  </div>
                )}

                {/* USPs */}
                {analysis.unique_selling_points?.length > 0 && (
                  <div>
                    <p className="text-xs font-medium text-muted-foreground mb-2">🎯 Unique Selling Points</p>
                    <ul className="text-sm space-y-1">
                      {analysis.unique_selling_points.map((usp: string, i: number) => (
                        <li key={i} className="flex items-start gap-2">
                          <span className="text-green mt-0.5">✓</span> {usp}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Detected Services */}
                {analysis.services_detected?.length > 0 && (
                  <div>
                    <p className="text-xs font-medium text-muted-foreground mb-2">🛠 Detected Services</p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {analysis.services_detected.map((s: any, i: number) => (
                        <div key={i} className="bg-muted rounded-lg p-2 text-sm">
                          <span className="font-medium">{s.name}</span>
                          {s.price && <span className="text-muted-foreground ml-1">• {s.price}</span>}
                          {s.duration && <span className="text-muted-foreground ml-1">• {s.duration}</span>}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* FAQs */}
                {analysis.faqs?.length > 0 && (
                  <div>
                    <p className="text-xs font-medium text-muted-foreground mb-2 flex items-center gap-1">
                      <HelpCircle className="h-3 w-3" /> Detected FAQs ({analysis.faqs.length})
                    </p>
                    <Accordion type="single" collapsible className="w-full">
                      {analysis.faqs.map((faq: any, i: number) => (
                        <AccordionItem key={i} value={`faq-${i}`} className="border-b-0">
                          <AccordionTrigger className="text-sm py-2 hover:no-underline">
                            {faq.question}
                          </AccordionTrigger>
                          <AccordionContent className="text-sm text-muted-foreground">
                            {faq.answer}
                          </AccordionContent>
                        </AccordionItem>
                      ))}
                    </Accordion>
                  </div>
                )}

                {/* Contact Info */}
                {analysis.contact && (analysis.contact.phone || analysis.contact.email) && (
                  <div>
                    <p className="text-xs font-medium text-muted-foreground mb-2">📞 Detected Contact Info</p>
                    <div className="text-sm space-y-1 text-muted-foreground">
                      {analysis.contact.phone && <p>Phone: {analysis.contact.phone}</p>}
                      {analysis.contact.email && <p>Email: {analysis.contact.email}</p>}
                      {analysis.contact.address && <p>Address: {analysis.contact.address}</p>}
                    </div>
                  </div>
                )}

                {/* Testimonials */}
                {analysis.testimonials?.length > 0 && (
                  <div>
                    <p className="text-xs font-medium text-muted-foreground mb-2">⭐ Testimonials Found</p>
                    <div className="space-y-2">
                      {analysis.testimonials.slice(0, 3).map((t: any, i: number) => (
                        <div key={i} className="bg-muted rounded-lg p-2 text-sm italic">
                          "{t.quote}" <span className="not-italic text-muted-foreground">— {t.author}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Pricing */}
                {analysis.pricing_info && (
                  <div>
                    <p className="text-xs font-medium text-muted-foreground mb-2">💰 Pricing Summary</p>
                    <p className="text-sm text-muted-foreground">{analysis.pricing_info}</p>
                  </div>
                )}
              </CardContent>
            </Card>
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

          {/* System Prompt */}
          <Card className="rounded-2xl">
            <CardHeader className="pb-2">
              <CardTitle className="text-base font-body">System Prompt</CardTitle>
            </CardHeader>
            <CardContent>
              {editingPrompt ? (
                <div className="space-y-3">
                  <Textarea value={promptDraft} onChange={(e) => setPromptDraft(e.target.value)} rows={10} className="rounded-xl font-mono text-sm" />
                  <div className="flex gap-2">
                    <Button size="sm" onClick={savePrompt} className="rounded-xl">Save</Button>
                    <Button size="sm" variant="outline" onClick={() => setEditingPrompt(false)} className="rounded-xl">Cancel</Button>
                  </div>
                </div>
              ) : (
                <>
                  <div className="bg-muted rounded-xl p-4 text-sm text-muted-foreground font-mono leading-relaxed max-h-40 overflow-y-auto">
                    {chatbot?.system_prompt || "No system prompt generated yet. Train your AI first."}
                  </div>
                  <Button variant="outline" size="sm" className="mt-3 rounded-xl" onClick={() => { setPromptDraft(chatbot?.system_prompt || ""); setEditingPrompt(true); }}>
                    Edit prompt
                  </Button>
                </>
              )}
            </CardContent>
          </Card>

          {/* Training Summary */}
          <Card className="rounded-2xl">
            <CardHeader className="pb-2">
              <CardTitle className="text-base font-body">Training Summary</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div><span className="text-muted-foreground">Total pages:</span> <span className="font-medium">{chatbot?.total_pages || 0}</span></div>
                <div><span className="text-muted-foreground">Text chunks:</span> <span className="font-medium">{chatbot?.total_chunks || 0}</span></div>
                <div><span className="text-muted-foreground">Last trained:</span> <span className="font-medium">{chatbot?.trained_at ? new Date(chatbot.trained_at).toLocaleString() : "Never"}</span></div>
                <div><span className="text-muted-foreground">Status:</span> <span className="font-medium">{chatbot?.status || "untrained"}</span></div>
              </div>
              <div className="flex gap-3 mt-4">
                <Button variant="outline" size="sm" className="rounded-xl gap-1" onClick={retrain} disabled={retraining}>
                  {retraining ? <Loader2 className="h-3 w-3 animate-spin" /> : <RefreshCw className="h-3 w-3" />}
                  {retraining ? "Retraining..." : "Retrain"}
                </Button>
              </div>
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
                      <div className={`max-w-[85%] px-3 py-2 rounded-xl text-sm ${
                        m.role === "user" ? "bg-foreground text-primary-foreground" : "bg-muted text-foreground"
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
