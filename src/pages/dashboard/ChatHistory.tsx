import { useState } from "react";
import { Search, Bot } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

const conversations = [
  {
    id: 1, name: "Rahul Sharma", time: "2 min ago",
    preview: "What are your prices for...",
    tag: "AI Handled", booked: true,
    messages: [
      { role: "user" as const, text: "What are your prices for haircut?", time: "2:34 PM" },
      { role: "bot" as const, text: "A haircut starts at ₹300 for men and ₹400 for women. Would you like to book an appointment?", time: "2:34 PM" },
      { role: "user" as const, text: "Yes please, book for tomorrow 4pm", time: "2:35 PM" },
      { role: "bot" as const, text: "Great! I found a slot at 4:00 PM tomorrow. May I have your name?", time: "2:35 PM" },
      { role: "user" as const, text: "Rahul Sharma", time: "2:35 PM" },
      { role: "bot" as const, text: "✅ Appointment confirmed! You'll receive an email confirmation.", time: "2:36 PM" },
    ],
  },
  {
    id: 2, name: "Unknown User", time: "15 min ago",
    preview: "Do you offer home service?",
    tag: "Unanswered", booked: false,
    messages: [
      { role: "user" as const, text: "Do you offer home service?", time: "2:19 PM" },
      { role: "bot" as const, text: "I'm sorry, I don't have information about home services. Let me connect you with the team for this.", time: "2:19 PM" },
    ],
  },
  {
    id: 3, name: "Priya M.", time: "1 hr ago",
    preview: "Book an appointment for tmrw",
    tag: "AI Handled", booked: true,
    messages: [
      { role: "user" as const, text: "Book an appointment for tomorrow", time: "1:12 PM" },
      { role: "bot" as const, text: "Sure! What service would you like? We have Haircut, Hair Color, Facial, and more.", time: "1:12 PM" },
    ],
  },
];

export default function ChatHistory() {
  const [selected, setSelected] = useState(conversations[0]);
  const [filter, setFilter] = useState("All");

  return (
    <div className="grid grid-cols-1 lg:grid-cols-5 gap-0 border rounded-2xl overflow-hidden bg-card h-[calc(100vh-10rem)]">
      {/* Left — list */}
      <div className="lg:col-span-2 border-r flex flex-col">
        <div className="p-3 border-b">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input placeholder="Search conversations..." className="pl-9 rounded-lg border-0 bg-muted text-sm" />
          </div>
          <div className="flex gap-1 mt-2">
            {["All", "AI Handled", "Unanswered"].map(f => (
              <Button key={f} variant={filter === f ? "default" : "ghost"} size="sm" className="text-xs rounded-full h-7" onClick={() => setFilter(f)}>
                {f}
              </Button>
            ))}
          </div>
        </div>
        <div className="flex-1 overflow-y-auto">
          {conversations.filter(c => filter === "All" || c.tag === filter).map(c => (
            <button
              key={c.id}
              onClick={() => setSelected(c)}
              className={`w-full text-left p-4 border-b hover:bg-muted/50 transition-colors ${selected.id === c.id ? "bg-muted" : ""}`}
            >
              <div className="flex justify-between items-start">
                <p className="font-medium text-sm">{c.name}</p>
                <span className="text-xs text-muted-foreground">{c.time}</span>
              </div>
              <p className="text-xs text-muted-foreground mt-1 truncate">"{c.preview}"</p>
              <div className="flex gap-2 mt-1.5">
                <Badge variant="secondary" className={`text-[10px] ${c.tag === "Unanswered" ? "bg-[hsl(var(--amber))]/10 text-[hsl(var(--amber))]" : ""}`}>
                  {c.tag === "Unanswered" ? "⚠️" : "💬"} {c.tag}
                </Badge>
                {c.booked && <Badge variant="secondary" className="text-[10px] bg-green/10 text-green">● Booked</Badge>}
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Right — conversation */}
      <div className="lg:col-span-3 flex flex-col">
        <div className="p-4 border-b">
          <p className="font-medium text-sm">{selected.name}</p>
          <p className="text-xs text-muted-foreground">yoursite.com/services · Feb 22</p>
        </div>
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {selected.messages.map((m, i) => (
            <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
              <div className={`max-w-[80%] px-3 py-2 rounded-xl text-sm ${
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
      </div>
    </div>
  );
}
