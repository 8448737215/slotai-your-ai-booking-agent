import { useState } from "react";
import { Bot, Send, X, GripVertical } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";

export default function Customize() {
  const [botName, setBotName] = useState("SlotAI Assistant");
  const [welcome, setWelcome] = useState("Hi! How can I help you today? 👋");
  const [color, setColor] = useState("#000000");
  const [prompts, setPrompts] = useState(["📅 Book Appointment", "💰 View Pricing", "🕐 Our Timings"]);
  const [showBooking, setShowBooking] = useState(true);
  const [autoDetect, setAutoDetect] = useState(true);
  const [collectEmail, setCollectEmail] = useState(true);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
      {/* Settings */}
      <div className="lg:col-span-3 space-y-6">
        <Card className="rounded-2xl">
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-body">Widget Appearance</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label className="text-sm">Bot name</Label>
              <Input value={botName} onChange={e => setBotName(e.target.value)} className="rounded-xl" />
            </div>
            <div className="space-y-2">
              <Label className="text-sm">Welcome message</Label>
              <Textarea value={welcome} onChange={e => setWelcome(e.target.value)} className="rounded-xl" rows={2} />
            </div>
            <div className="space-y-2">
              <Label className="text-sm">Primary color</Label>
              <div className="flex items-center gap-3">
                <input type="color" value={color} onChange={e => setColor(e.target.value)} className="h-9 w-9 rounded-lg border cursor-pointer" />
                <Input value={color} onChange={e => setColor(e.target.value)} className="rounded-xl w-28 font-mono text-sm" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-2xl">
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-body">Quick Prompts</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {prompts.map((p, i) => (
              <div key={i} className="flex items-center gap-2 bg-muted rounded-xl px-3 py-2">
                <GripVertical className="h-4 w-4 text-muted-foreground cursor-grab" />
                <span className="flex-1 text-sm">{p}</span>
                <button onClick={() => setPrompts(prev => prev.filter((_, j) => j !== i))} className="text-muted-foreground hover:text-destructive">
                  <X className="h-4 w-4" />
                </button>
              </div>
            ))}
            <Button variant="outline" size="sm" className="rounded-xl mt-2">+ Add quick prompt</Button>
          </CardContent>
        </Card>

        <Card className="rounded-2xl">
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-body">Booking Settings</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <Label className="text-sm">Show booking flow in chat</Label>
              <Switch checked={showBooking} onCheckedChange={setShowBooking} />
            </div>
            <div className="flex items-center justify-between">
              <Label className="text-sm">Auto-detect booking intent</Label>
              <Switch checked={autoDetect} onCheckedChange={setAutoDetect} />
            </div>
            <div className="flex items-center justify-between">
              <Label className="text-sm">Collect email for confirmation</Label>
              <Switch checked={collectEmail} onCheckedChange={setCollectEmail} />
            </div>
          </CardContent>
        </Card>

        <div className="flex gap-3">
          <Button className="rounded-xl">Save Changes</Button>
          <Button variant="outline" className="rounded-xl">Reset to defaults</Button>
        </div>
      </div>

      {/* Live preview */}
      <div className="lg:col-span-2">
        <Card className="rounded-2xl sticky top-24">
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-body">Preview</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="bg-muted rounded-xl p-4 min-h-[400px] relative flex flex-col items-end justify-end">
              <p className="absolute top-4 left-4 text-xs text-muted-foreground">Mock website content...</p>

              {/* Widget preview */}
              <div className="w-72 bg-card rounded-2xl border shadow-lg overflow-hidden">
                <div className="p-3 flex items-center gap-2 border-b" style={{ background: color }}>
                  <Bot className="h-4 w-4 text-white" />
                  <span className="text-sm font-medium text-white">{botName}</span>
                  <X className="h-3 w-3 text-white/70 ml-auto" />
                </div>
                <div className="p-3 space-y-2">
                  <div className="bg-muted rounded-xl px-3 py-2 text-sm max-w-[90%]">{welcome}</div>
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    {prompts.map((p, i) => (
                      <span key={i} className="text-xs bg-muted px-2.5 py-1 rounded-full">{p}</span>
                    ))}
                  </div>
                </div>
                <div className="border-t p-2 flex gap-2">
                  <div className="flex-1 bg-muted rounded-lg px-3 py-1.5 text-xs text-muted-foreground">Type a message...</div>
                  <div className="h-7 w-7 rounded-lg flex items-center justify-center" style={{ background: color }}>
                    <Send className="h-3 w-3 text-white" />
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
