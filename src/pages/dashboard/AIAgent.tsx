import { useState } from "react";
import { Bot, Globe, FileText, Type, Send, RefreshCw, Trash2, Plus } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";

const sources = [
  { name: "yoursite.com", type: "🌐 URL", pages: "24 pages", status: "Trained" },
  { name: "services.pdf", type: "📄 File", pages: "3 pages", status: "Trained" },
  { name: "FAQ Document", type: "📝 Text", pages: "1 page", status: "Trained" },
];

const chatMessages: { role: "user" | "bot"; text: string }[] = [
  { role: "bot" as const, text: "Hi! I'm your AI agent. Ask me anything to test my responses." },
];

export default function AIAgent() {
  const [messages, setMessages] = useState(chatMessages);
  const [input, setInput] = useState("");

  const sendMessage = () => {
    if (!input.trim()) return;
    setMessages(prev => [...prev, { role: "user" as const, text: input }]);
    const q = input;
    setInput("");
    setTimeout(() => {
      setMessages(prev => [...prev, { role: "bot" as const, text: `Thanks for asking about "${q}". As a demo, I'd answer based on your trained content here.` }]);
    }, 1000);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <h2 className="text-lg font-heading">AI Agent</h2>
        <Badge variant="outline" className="gap-1.5 text-green border-green/30">
          <span className="h-2 w-2 rounded-full bg-green animate-pulse-dot" /> Ready
        </Badge>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* Left — sources & prompt */}
        <div className="lg:col-span-3 space-y-6">
          <Card className="rounded-2xl">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-base font-body">Training Sources</CardTitle>
              <Button size="sm" variant="outline" className="rounded-xl gap-1"><Plus className="h-3 w-3" /> Add New</Button>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead><tr className="text-muted-foreground border-b">
                    <th className="text-left py-2 font-medium">Source</th>
                    <th className="text-left py-2 font-medium">Type</th>
                    <th className="text-left py-2 font-medium">Pages</th>
                    <th className="text-left py-2 font-medium">Status</th>
                  </tr></thead>
                  <tbody>
                    {sources.map((s, i) => (
                      <tr key={i} className="border-b last:border-0">
                        <td className="py-2.5">{s.name}</td>
                        <td className="py-2.5">{s.type}</td>
                        <td className="py-2.5 text-muted-foreground">{s.pages}</td>
                        <td className="py-2.5"><Badge variant="secondary" className="text-green bg-green/10">✅ {s.status}</Badge></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>

          <Card className="rounded-2xl">
            <CardHeader className="pb-2">
              <CardTitle className="text-base font-body">System Prompt</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="bg-muted rounded-xl p-4 text-sm text-muted-foreground font-mono leading-relaxed">
                You are the AI assistant for John's Salon. You help customers with questions about services, pricing, and availability. You can book appointments. Always be friendly and professional. If you don't know something, say you'll connect them with the team.
              </div>
              <Button variant="outline" size="sm" className="mt-3 rounded-xl">Edit prompt</Button>
            </CardContent>
          </Card>

          <Card className="rounded-2xl">
            <CardHeader className="pb-2">
              <CardTitle className="text-base font-body">Training Summary</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div><span className="text-muted-foreground">Total pages:</span> <span className="font-medium">27</span></div>
                <div><span className="text-muted-foreground">Text chunks:</span> <span className="font-medium">342</span></div>
                <div><span className="text-muted-foreground">Last trained:</span> <span className="font-medium">2 hours ago</span></div>
                <div><span className="text-muted-foreground">Languages:</span> <span className="font-medium">English, Hindi</span></div>
              </div>
              <div className="flex gap-3 mt-4">
                <Button variant="outline" size="sm" className="rounded-xl gap-1"><RefreshCw className="h-3 w-3" /> Retrain</Button>
                <Button variant="outline" size="sm" className="rounded-xl gap-1 text-destructive"><Trash2 className="h-3 w-3" /> Clear & Retrain</Button>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right — test chat */}
        <div className="lg:col-span-2">
          <Card className="rounded-2xl sticky top-24">
            <CardHeader className="pb-2">
              <CardTitle className="text-base font-body">Test Your AI Agent</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="border rounded-xl h-80 flex flex-col">
                <div className="flex-1 overflow-y-auto p-3 space-y-3">
                  {messages.map((m, i) => (
                    <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
                      <div className={`max-w-[85%] px-3 py-2 rounded-xl text-sm ${
                        m.role === "user"
                          ? "bg-foreground text-primary-foreground"
                          : "bg-muted text-foreground"
                      }`}>
                        {m.role === "bot" && <Bot className="h-3 w-3 inline mr-1 opacity-60" />}
                        {m.text}
                      </div>
                    </div>
                  ))}
                </div>
                <div className="border-t p-2 flex gap-2">
                  <Input
                    value={input}
                    onChange={e => setInput(e.target.value)}
                    onKeyDown={e => e.key === "Enter" && sendMessage()}
                    placeholder="Type a test message..."
                    className="rounded-lg border-0 bg-muted text-sm"
                  />
                  <Button size="icon" onClick={sendMessage} className="rounded-lg shrink-0">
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
