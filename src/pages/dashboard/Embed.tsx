import { useState } from "react";
import { Copy, Check, ExternalLink, Phone } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";

const embedCode = `<!-- SlotAI Widget -->
<script
  src="https://cdn.slotai.in/widget.js"
  data-bot-id="abc123xyz">
</script>`;

const platforms = ["WordPress", "Wix", "Squarespace", "Shopify", "Webflow"];

export default function Embed() {
  const [copied, setCopied] = useState(false);
  const [enableReminders, setEnableReminders] = useState(true);

  const copyCode = () => {
    navigator.clipboard.writeText(embedCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <Tabs defaultValue="widget" className="space-y-6">
      <TabsList className="rounded-xl bg-muted">
        <TabsTrigger value="widget" className="rounded-lg">🌐 Website Widget</TabsTrigger>
        <TabsTrigger value="voice" className="rounded-lg">📞 Voice Agent</TabsTrigger>
        <TabsTrigger value="reminders" className="rounded-lg">🔔 Reminders</TabsTrigger>
      </TabsList>

      <TabsContent value="widget" className="space-y-6">
        <Card className="rounded-2xl">
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-body">Your embed code</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="bg-surface-dark rounded-xl p-4 relative">
              <pre className="text-sm text-surface-dark-foreground font-mono whitespace-pre-wrap">{embedCode}</pre>
              <Button
                variant="ghost" size="sm"
                className="absolute top-2 right-2 text-surface-dark-foreground hover:text-white"
                onClick={copyCode}
              >
                {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                {copied ? "Copied" : "Copy"}
              </Button>
            </div>
            <p className="text-sm text-muted-foreground mt-3">Paste this before the {"</body>"} tag on every page of your website.</p>
          </CardContent>
        </Card>

        <Card className="rounded-2xl">
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-body">Platform Guides</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-3">
              {platforms.map(p => (
                <Button key={p} variant="outline" className="rounded-xl gap-2">
                  {p} <ExternalLink className="h-3 w-3" />
                </Button>
              ))}
            </div>
          </CardContent>
        </Card>
      </TabsContent>

      <TabsContent value="voice" className="space-y-6">
        <Card className="rounded-2xl">
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-body">Your SlotAI Phone Number</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-3 bg-muted rounded-xl p-4">
              <Phone className="h-5 w-5 text-muted-foreground" />
              <span className="font-mono text-lg">+91 80 4567 8901</span>
              <Button variant="ghost" size="sm" className="ml-auto"><Copy className="h-4 w-4" /></Button>
            </div>
            <p className="text-sm text-muted-foreground mt-3">Forward your existing business number to this number to activate the AI voice agent.</p>
          </CardContent>
        </Card>

        <Card className="rounded-2xl">
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-body">Voice Settings</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label className="text-sm">Language</Label>
              <div className="flex gap-3">
                {["English", "Hindi", "Both (auto-detect)"].map(l => (
                  <Badge key={l} variant="outline" className="cursor-pointer hover:bg-muted px-3 py-1.5">{l}</Badge>
                ))}
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Badge variant="secondary" className="bg-green/10 text-green gap-1.5">
                <span className="h-2 w-2 rounded-full bg-green" /> Voice agent active
              </Badge>
            </div>
          </CardContent>
        </Card>
      </TabsContent>

      <TabsContent value="reminders" className="space-y-6">
        <Card className="rounded-2xl">
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-body">Automatic Reminder Calls</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <Label className="text-sm">Enable reminder calls</Label>
              <Switch checked={enableReminders} onCheckedChange={setEnableReminders} />
            </div>
            <div className="space-y-2">
              <Label className="text-sm">When to call</Label>
              <div className="space-y-2">
                {["2 hours before appointment", "1 day before appointment"].map((t, i) => (
                  <label key={i} className="flex items-center gap-2 text-sm">
                    <input type="radio" name="reminder" defaultChecked={i === 0} className="accent-foreground" />
                    {t}
                  </label>
                ))}
              </div>
            </div>
            <div className="space-y-2">
              <Label className="text-sm">Reminder script preview</Label>
              <Textarea
                className="rounded-xl font-mono text-xs"
                rows={4}
                defaultValue={`Hi [Customer Name]! This is a reminder from John's Salon. You have a [Service] appointment scheduled for today at [Time]. Press 1 to confirm or 2 to cancel. Thank you!`}
              />
            </div>
          </CardContent>
        </Card>
      </TabsContent>
    </Tabs>
  );
}
