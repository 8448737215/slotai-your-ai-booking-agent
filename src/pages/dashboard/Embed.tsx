import { useEffect, useMemo, useState } from "react";
import { Copy, Check, Code, Globe, Zap, Eye, ExternalLink, Sparkles } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useBusiness } from "@/hooks/use-business";

export default function Embed() {
  const { chatbot, loading } = useBusiness();
  const [copied, setCopied] = useState(false);
  const [previewActive, setPreviewActive] = useState(false);
  const [vibeCopied, setVibeCopied] = useState(false);

  const chatbotId = chatbot?.id ?? null;

  // Clean up widget when navigating away
  useEffect(() => {
    return () => {
      ["sai-widget", "sai-css", "sai-vars", "sai-font", "sai-preview-script"].forEach((id) => {
        const el = document.getElementById(id);
        if (el) el.remove();
      });
      (window as any).__slotai_loaded = false;
      (window as any).SlotAI = undefined;
    };
  }, []);

  const publishedUrl = "https://cldgzafouuhrwvodumkx.supabase.co/functions/v1";
  const widgetVersion = "5.3";

  const embedCode = chatbotId
    ? `<script>\n  window.SlotAI = { chatbotId: "${chatbotId}" }\n</script>\n<script src="${publishedUrl}/widget-js?v=${widgetVersion}" async></script>`
    : "";

  const vibePrompt = useMemo(() => {
    if (!chatbotId) return "";
    return [
      "Goal: Add the SlotAI widget to my website.",
      "",
      "Instructions:",
      "- Insert the snippet below before the closing </body> tag on every page.",
      "- Keep it exactly as-is.",
      "- After deploying, confirm the chat bubble appears bottom-right and opens on click.",
      "",
      "Embed snippet:",
      embedCode,
    ].join("\n");
  }, [chatbotId, embedCode]);

  const copyCode = async () => {
    if (!embedCode) return;
    await navigator.clipboard.writeText(embedCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const copyVibePrompt = async () => {
    if (!vibePrompt) return;
    await navigator.clipboard.writeText(vibePrompt);
    setVibeCopied(true);
    setTimeout(() => setVibeCopied(false), 2000);
  };

  const togglePreview = () => {
    if (previewActive) {
      ["sai-widget", "sai-css", "sai-vars", "sai-font", "sai-preview-script"].forEach((id) => {
        const el = document.getElementById(id);
        if (el) el.remove();
      });
      (window as any).__slotai_loaded = false;
      (window as any).SlotAI = undefined;
      setPreviewActive(false);
      return;
    }

    if (!chatbotId) return;

    // Clean any stale state first
    ["sai-widget", "sai-css", "sai-vars", "sai-font", "sai-preview-script"].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.remove();
    });

    (window as any).__slotai_loaded = false;
    (window as any).SlotAI = { chatbotId };

    const s = document.createElement("script");
    s.id = "sai-preview-script";
    s.src = "/widget.js?t=" + Date.now();
    s.async = true;
    document.body.appendChild(s);

    setPreviewActive(true);
  };

  const platformLinks = [
    {
      name: "WordPress",
      href: "https://wordpress.com/log-in",
      desc: "Login (wordpress.com)",
    },
    {
      name: "Shopify",
      href: "https://accounts.shopify.com/store-login",
      desc: "Store login",
    },
    {
      name: "Wix",
      href: "https://users.wix.com/signin",
      desc: "Login",
    },
    {
      name: "Webflow",
      href: "https://webflow.com/login",
      desc: "Login",
    },
  ] as const;

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Hero */}
      <div className="rounded-xl sm:rounded-2xl border bg-card p-4 sm:p-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 sm:gap-3 mb-2">
              <div className="p-2 bg-muted rounded-xl">
                <Code className="h-4 w-4 sm:h-5 sm:w-5 text-foreground" />
              </div>
              <h2 className="text-base sm:text-xl font-semibold">Embed & Setup</h2>
            </div>
            <p className="text-xs sm:text-sm text-muted-foreground max-w-xl">
              Two scripts, one paste. Widget opens only when users click the bubble.
            </p>
          </div>
          {chatbotId && (
            <Badge variant="secondary" className="bg-primary/10 text-primary whitespace-nowrap">
              ● Agent Ready
            </Badge>
          )}
        </div>
      </div>

      {/* Step 1: Copy */}
      <Card className="rounded-xl sm:rounded-2xl">
        <CardHeader className="pb-2 px-3 sm:px-6">
          <CardTitle className="text-sm sm:text-base font-body flex items-center gap-2">
            <Zap className="h-4 w-4 text-primary" /> Step 1 — Copy embed code
          </CardTitle>
        </CardHeader>
        <CardContent className="px-3 sm:px-6">
          {loading ? (
            <div className="bg-muted rounded-xl p-4 sm:p-6 text-center text-sm text-muted-foreground">
              Loading your chatbot...
            </div>
          ) : !chatbotId ? (
            <div className="bg-muted rounded-xl p-4 sm:p-6 text-center">
              <p className="text-xs sm:text-sm text-muted-foreground font-medium">
                No AI agent found — complete onboarding first.
              </p>
            </div>
          ) : (
            <>
              <div className="rounded-xl border bg-muted/40 p-3 sm:p-4 relative">
                <pre className="text-[11px] sm:text-sm text-foreground font-mono whitespace-pre-wrap leading-relaxed overflow-x-auto">
                  {embedCode}
                </pre>
                <Button
                  variant="secondary"
                  size="sm"
                  className="absolute top-2 right-2 text-xs"
                  onClick={copyCode}
                >
                  {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                  <span className="ml-1 hidden sm:inline">{copied ? "Copied" : "Copy"}</span>
                </Button>
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3 mt-3">
                <p className="text-xs sm:text-sm text-muted-foreground flex-1">
                  Paste this snippet before the <code className="bg-muted px-1 py-0.5 rounded text-[10px] sm:text-xs">&lt;/body&gt;</code> tag.
                </p>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={togglePreview}
                  className="gap-1.5 shrink-0 w-full sm:w-auto text-xs sm:text-sm"
                >
                  <Eye className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                  {previewActive ? "Hide Preview" : "Preview Widget"}
                </Button>
              </div>

              <div className="mt-4 grid gap-3">
                <div className="rounded-xl border bg-card p-3 sm:p-4">
                  <p className="text-xs sm:text-sm font-medium mb-2">Step-by-step (manual)</p>
                  <ol className="grid gap-2 text-xs sm:text-sm text-muted-foreground">
                    <li><span className="text-foreground font-medium">1.</span> Open your website theme / footer settings.</li>
                    <li><span className="text-foreground font-medium">2.</span> Paste the snippet before <code className="bg-muted px-1 py-0.5 rounded">&lt;/body&gt;</code>.</li>
                    <li><span className="text-foreground font-medium">3.</span> Publish and refresh your site.</li>
                    <li><span className="text-foreground font-medium">4.</span> Click the chat bubble (bottom-right) to open.</li>
                  </ol>
                </div>

                <div className="rounded-xl border bg-card p-3 sm:p-4">
                  <div className="flex items-center justify-between gap-3 mb-3">
                    <p className="text-xs sm:text-sm font-medium flex items-center gap-2">
                      <Globe className="h-4 w-4" /> Quick links
                    </p>
                    <p className="text-[10px] sm:text-xs text-muted-foreground">Opens in new tab</p>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {platformLinks.map((p) => (
                      <Button key={p.name} variant="outline" size="sm" className="justify-between" asChild>
                        <a href={p.href} target="_blank" rel="noreferrer">
                          <span className="text-xs">{p.name}</span>
                          <ExternalLink className="h-3.5 w-3.5" />
                        </a>
                      </Button>
                    ))}
                  </div>
                  <p className="text-[10px] sm:text-xs text-muted-foreground mt-2">
                    Tip: In each platform, look for “Custom Code”, “Footer code”, or “Theme / Layout”.
                  </p>
                </div>

                {/* Vibe coding */}
                <Dialog>
                  <DialogTrigger asChild>
                    <Button variant="secondary" className="w-full sm:w-auto gap-2" disabled={!chatbotId}>
                      <Sparkles className="h-4 w-4" /> Vibe coding prompt
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="sm:max-w-2xl">
                    <DialogHeader>
                      <DialogTitle>Vibe coding prompt</DialogTitle>
                      <DialogDescription>
                        Copy this and paste into any vibe-coding tool; it includes your embed snippet.
                      </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-3">
                      <Textarea value={vibePrompt} readOnly className="min-h-[220px] font-mono text-xs" />
                      <div className="flex items-center justify-end gap-2">
                        <Button variant="outline" onClick={copyVibePrompt} className="gap-2">
                          {vibeCopied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                          {vibeCopied ? "Copied" : "Copy prompt"}
                        </Button>
                      </div>
                    </div>
                  </DialogContent>
                </Dialog>
              </div>

              <div className="mt-4 p-3 rounded-xl border bg-muted/30">
                <p className="text-[10px] sm:text-xs text-muted-foreground">
                  If you embedded the widget before March 6, 2026, please re-copy and re-paste to get the latest widget build.
                </p>
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
