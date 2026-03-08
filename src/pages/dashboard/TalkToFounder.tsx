import { MessageCircle, ShieldCheck, Wrench } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

const WHATSAPP_LINK = "https://wa.me/919310022939";

export default function TalkToFounder() {
  return (
    <div className="space-y-6">
      <Card className="rounded-2xl border-border/60">
        <CardHeader>
          <CardTitle className="text-xl font-heading">Talk to Founder</CardTitle>
          <CardDescription>
            Direct WhatsApp support for setup help, bugs, and onboarding guidance.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="rounded-xl border border-border bg-muted/40 p-4 text-sm">
            WhatsApp: <span className="font-semibold">+91 93100 22939</span>
          </div>
          <Button asChild className="rounded-xl w-full sm:w-auto">
            <a href={WHATSAPP_LINK} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2">
              <MessageCircle className="h-4 w-4" /> Connect on WhatsApp
            </a>
          </Button>
        </CardContent>
      </Card>

      <div className="grid gap-4 md:grid-cols-2">
        <Card className="rounded-2xl border-border/60">
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2"><Wrench className="h-4 w-4 text-primary" /> Fast Bug Fixes</CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">
            Share screenshot/video and we’ll help you resolve widget, call, or setup issues quickly.
          </CardContent>
        </Card>
        <Card className="rounded-2xl border-border/60">
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2"><ShieldCheck className="h-4 w-4 text-primary" /> Onboarding Help</CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">
            Get guided setup from URL scan to live widget embedding with best-practice recommendations.
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
