import { useState, useEffect } from "react";
import { Copy, Check, Code, Globe, Zap, Eye } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";

export default function Embed() {
  const { user } = useAuth();
  const [copied, setCopied] = useState(false);
  const [chatbotId, setChatbotId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [previewActive, setPreviewActive] = useState(false);

  useEffect(() => {
    (async () => {
      if (!user) return;
      const { data: biz } = await supabase
        .from("businesses")
        .select("id")
        .eq("user_id", user.id)
        .order("updated_at", { ascending: false })
        .limit(1)
        .single();

      if (biz) {
        const { data: cb } = await supabase
          .from("chatbots")
          .select("id")
          .eq("business_id", biz.id)
          .order("trained_at", { ascending: false, nullsFirst: false })
          .limit(1)
          .single();

        if (cb) setChatbotId(cb.id);
      }
      setLoading(false);
    })();
  }, [user]);

  // Clean up widget when navigating away
  useEffect(() => {
    return () => {
      ["sai-widget", "sai-css", "sai-vars", "sai-font", "sai-preview-script"].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.remove();
      });
      (window as any).__slotai_loaded = false;
      (window as any).SlotAI = undefined;
    };
  }, []);

  const publishedUrl = "https://cldgzafouuhrwvodumkx.supabase.co/functions/v1";
  const widgetVersion = "2.2";

  const embedCode = chatbotId
    ? `<script>\n  window.SlotAI = { chatbotId: "${chatbotId}" }\n</script>\n<script src="${publishedUrl}/widget-js?v=${widgetVersion}" async></script>`
    : "";

  const copyCode = () => {
    navigator.clipboard.writeText(embedCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const togglePreview = () => {
    if (previewActive) {
      // Fully remove widget — IDs match public/widget.js + the injected script tag
      ["sai-widget", "sai-css", "sai-vars", "sai-font", "sai-preview-script"].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.remove();
      });
      (window as any).__slotai_loaded = false;
      (window as any).SlotAI = undefined;
      setPreviewActive(false);
    } else {
      // Clean any stale state first
      ["sai-widget", "sai-css", "sai-vars", "sai-font", "sai-preview-script"].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.remove();
      });
      (window as any).__slotai_loaded = false;
      (window as any).SlotAI = { chatbotId };
      const s = document.createElement("script");
      s.id = "sai-preview-script";
      s.src = "/widget.js?t=" + Date.now(); // cache-bust
      s.async = true;
      document.body.appendChild(s);
      setPreviewActive(true);
    }
  };

  return (
    <div className="space-y-6">
      {/* Hero */}
      <div className="bg-gradient-to-r from-foreground to-foreground/80 text-primary-foreground rounded-2xl p-6">
        <div className="flex items-center gap-3 mb-2">
          <div className="p-2 bg-white/10 rounded-xl">
            <Code className="h-5 w-5" />
          </div>
          <h2 className="text-xl font-semibold">Add AI Chat to Your Website</h2>
        </div>
        <p className="text-sm opacity-80 max-w-lg">
          Just paste two lines of code and your AI booking assistant will appear on your website — ready to chat with customers and take bookings 24/7.
        </p>
      </div>

      {/* Embed Code */}
      <Card className="rounded-2xl border-2 border-dashed">
        <CardHeader className="pb-2">
          <div className="flex items-center justify-between">
            <CardTitle className="text-base font-body flex items-center gap-2">
              <Zap className="h-4 w-4 text-amber-500" /> Your Embed Code
            </CardTitle>
            {chatbotId && (
              <Badge variant="secondary" className="bg-green-500/10 text-green-600 text-xs">
                ● Agent Ready
              </Badge>
            )}
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="bg-muted rounded-xl p-6 text-center text-sm text-muted-foreground">
              Loading your chatbot...
            </div>
          ) : !chatbotId ? (
            <div className="bg-amber-50 dark:bg-amber-500/10 rounded-xl p-6 text-center">
              <p className="text-sm text-amber-700 dark:text-amber-400 font-medium">
                ⚠️ No AI agent found. Complete the onboarding first to create your chatbot.
              </p>
            </div>
          ) : (
            <>
              <div className="bg-gray-950 rounded-xl p-4 relative group">
                <pre className="text-sm text-green-400 font-mono whitespace-pre-wrap leading-relaxed">{embedCode}</pre>
                <Button
                  variant="ghost" size="sm"
                  className="absolute top-2 right-2 text-gray-400 hover:text-white bg-gray-800/60 hover:bg-gray-700"
                  onClick={copyCode}
                >
                  {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                  {copied ? " Copied!" : " Copy"}
                </Button>
              </div>
              <div className="flex items-center gap-3 mt-3">
                <p className="text-sm text-muted-foreground flex-1">
                  Paste this snippet before the <code className="bg-muted px-1.5 py-0.5 rounded text-xs">&lt;/body&gt;</code> tag on every page of your website.
                </p>
                <Button variant="outline" size="sm" onClick={togglePreview} className="gap-1.5 shrink-0">
                  <Eye className="h-4 w-4" />
                  {previewActive ? "Hide Preview" : "Preview Widget"}
                </Button>
              </div>
              <div className="mt-3 p-3 rounded-xl bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/20">
                <p className="text-xs text-amber-700 dark:text-amber-400">
                  ⚠️ If you embedded the widget before March 6, 2026, please re-copy and re-paste the updated code for the latest design & features.
                </p>
              </div>
            </>
          )}
        </CardContent>
      </Card>

      {/* Step by Step Instructions */}
      <Card className="rounded-2xl">
        <CardHeader className="pb-2">
          <CardTitle className="text-base font-body">📋 Integration Guide</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {[
            { step: "1", title: "Copy the embed code above", desc: 'Click the "Copy" button to copy the two-line widget script to your clipboard.' },
            { step: "2", title: "Open your website's HTML", desc: "Find your website's main HTML file, theme file, or page editor." },
            { step: "3", title: <>Paste before <code className="bg-muted px-1 py-0.5 rounded text-xs">&lt;/body&gt;</code></>, desc: "Place the snippet just before the closing body tag. Save and publish." },
            { step: "✓", title: "Done! Your AI chat widget will appear", desc: "A chat bubble will appear on the bottom-right corner of your website, ready to help customers.", done: true },
          ].map((s, i) => (
            <div key={i} className="flex gap-3">
              <div className={`flex-shrink-0 w-7 h-7 rounded-full text-xs font-bold flex items-center justify-center ${s.done ? "bg-green-500 text-white" : "bg-foreground text-primary-foreground"}`}>
                {s.step}
              </div>
              <div>
                <p className="text-sm font-medium">{s.title}</p>
                <p className="text-xs text-muted-foreground mt-0.5">{s.desc}</p>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Platform-specific guides */}
      <Card className="rounded-2xl">
        <CardHeader className="pb-2">
          <CardTitle className="text-base font-body flex items-center gap-2">
            <Globe className="h-4 w-4" /> Platform-Specific Instructions
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {[
            { name: "WordPress", emoji: "🔷", desc: "Go to Appearance → Theme File Editor → footer.php. Paste the code before </body>. Or use a plugin like 'Insert Headers and Footers'." },
            { name: "Shopify", emoji: "🟢", desc: "Go to Online Store → Themes → Edit code → theme.liquid. Paste the code just before the closing </body> tag." },
            { name: "Wix", emoji: "🔵", desc: "Go to Settings → Advanced → Custom Code. Add the embed code and set it to load on all pages in the body (end)." },
            { name: "Squarespace", emoji: "⬛", desc: "Go to Settings → Advanced → Code Injection. Paste the code in the Footer section." },
            { name: "Webflow", emoji: "🟣", desc: "Go to Project Settings → Custom Code. Paste the code in the Footer Code section." },
            { name: "Custom HTML", emoji: "📄", desc: "Simply paste the embed code before </body> in your HTML file. Works with any static site, React, Next.js, etc." },
          ].map(p => (
            <div key={p.name} className="flex items-start gap-3 p-3 rounded-xl bg-muted/50 hover:bg-muted transition-colors">
              <span className="text-lg">{p.emoji}</span>
              <div>
                <p className="text-sm font-medium">{p.name}</p>
                <p className="text-xs text-muted-foreground mt-0.5">{p.desc}</p>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
