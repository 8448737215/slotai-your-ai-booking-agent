import { useEffect, useMemo, useState } from "react";
import { Copy, Check, Code, Globe, Zap, Eye, ExternalLink, Sparkles, Lock, MessageSquare, ShoppingBag, Phone, ArrowRight, AlertCircle } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger,
} from "@/components/ui/dialog";
import { useBusiness } from "@/hooks/use-business";
import { useSubscription } from "@/hooks/use-subscription";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";

export default function Embed() {
  const { chatbot, business, loading } = useBusiness();
  const { plan } = useSubscription();
  const navigate = useNavigate();
  const [copied, setCopied] = useState(false);
  const [previewActive, setPreviewActive] = useState(false);
  const [vibeCopied, setVibeCopied] = useState(false);

  // Email Notifications state
  const [notificationEmail, setNotificationEmail] = useState("");
  const [emailConnected, setEmailConnected] = useState(false);
  const [emailSaving, setEmailSaving] = useState(false);

  // Shopify state
  const [shopifyUrl, setShopifyUrl] = useState("");
  const [shopifyToken, setShopifyToken] = useState("");
  const [shopifyConnected, setShopifyConnected] = useState(false);
  const [shopifySaving, setShopifySaving] = useState(false);
  const [shopifyStep, setShopifyStep] = useState<"info" | "token">("info");

  const chatbotId = chatbot?.id ?? null;
  const canIntegrate = plan === "growth" || plan === "scale";

  useEffect(() => {
    if (business) {
      setNotificationEmail((business as any).notification_email || "");
      setEmailConnected(!!(business as any).notification_email);
      setShopifyUrl((business as any).shopify_store_url || "");
      setShopifyToken((business as any).shopify_access_token || "");
      setShopifyConnected((business as any).shopify_connected || false);
    }
  }, [business]);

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
  const widgetVersion = "5.4";

  const embedCode = chatbotId
    ? `<script>\n  window.SlotAI = { chatbotId: "${chatbotId}" }\n</script>\n<script src="${publishedUrl}/widget-js?v=${widgetVersion}" async></script>`
    : "";

  const vibePrompt = useMemo(() => {
    if (!chatbotId) return "";
    return [
      "Goal: Add the SlotAI widget to my website.",
      "", "Instructions:",
      "- Insert the snippet below before the closing </body> tag on every page.",
      "- Keep it exactly as-is.",
      "- After deploying, confirm the chat bubble appears bottom-right and opens on click.",
      "", "Embed snippet:", embedCode,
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

  const saveEmailNotification = async () => {
    if (!business) return;
    setEmailSaving(true);
    const { error } = await supabase.from("businesses").update({
      notification_email: notificationEmail.trim() || null,
    } as any).eq("id", business.id);
    setEmailSaving(false);
    if (error) { toast.error("Failed to save"); return; }
    setEmailConnected(!!notificationEmail.trim());
    toast.success(notificationEmail.trim() ? "Email notifications enabled!" : "Email notifications disabled");
  };

  const handleShopifyAuthorize = () => {
    if (!shopifyUrl.trim()) {
      toast.error("Please enter your Shopify store URL first");
      return;
    }
    // Open Shopify admin custom apps page
    const storeUrl = shopifyUrl.trim().replace(/\/+$/, "");
    const adminUrl = `${storeUrl}/admin/settings/apps/development`;
    window.open(adminUrl, "_blank");
    setShopifyStep("token");
  };

  const saveShopify = async () => {
    if (!business) return;
    if (!shopifyToken.trim()) {
      toast.error("Please paste the Admin API access token");
      return;
    }
    setShopifySaving(true);
    const { error } = await supabase.from("businesses").update({
      shopify_store_url: shopifyUrl.trim(),
      shopify_access_token: shopifyToken.trim(),
      shopify_connected: !!(shopifyUrl.trim() && shopifyToken.trim()),
    } as any).eq("id", business.id);
    setShopifySaving(false);
    if (error) { toast.error("Failed to save"); return; }
    setShopifyConnected(!!(shopifyUrl.trim() && shopifyToken.trim()));
    toast.success("Shopify connected! Your AI agent can now check order status.");
  };

  const disconnectShopify = async () => {
    if (!business) return;
    setShopifySaving(true);
    await supabase.from("businesses").update({
      shopify_store_url: null,
      shopify_access_token: null,
      shopify_connected: false,
    } as any).eq("id", business.id);
    setShopifySaving(false);
    setShopifyConnected(false);
    setShopifyUrl("");
    setShopifyToken("");
    setShopifyStep("info");
    toast.success("Shopify disconnected");
  };

  const platformLinks = [
    { name: "WordPress", href: "https://wordpress.com/log-in", desc: "Login (wordpress.com)" },
    { name: "Shopify", href: "https://accounts.shopify.com/store-login", desc: "Store login" },
    { name: "Wix", href: "https://users.wix.com/signin", desc: "Login" },
    { name: "Webflow", href: "https://webflow.com/login", desc: "Login" },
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
              Add the widget to your site and connect integrations.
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
                <Button variant="secondary" size="sm" className="absolute top-2 right-2 text-xs" onClick={copyCode}>
                  {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                  <span className="ml-1 hidden sm:inline">{copied ? "Copied" : "Copy"}</span>
                </Button>
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3 mt-3">
                <p className="text-xs sm:text-sm text-muted-foreground flex-1">
                  Paste before <code className="bg-muted px-1 py-0.5 rounded text-[10px] sm:text-xs">&lt;/body&gt;</code> tag.
                </p>
                <Button variant="outline" size="sm" onClick={togglePreview} className="gap-1.5 shrink-0 w-full sm:w-auto text-xs sm:text-sm">
                  <Eye className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                  {previewActive ? "Hide Preview" : "Preview Widget"}
                </Button>
              </div>

              <div className="mt-4 rounded-xl border bg-card p-3 sm:p-4">
                <p className="text-xs sm:text-sm font-medium mb-2">Step-by-step</p>
                <ol className="grid gap-1.5 text-xs sm:text-sm text-muted-foreground">
                  <li><span className="text-foreground font-medium">1.</span> Open your website footer/theme settings.</li>
                  <li><span className="text-foreground font-medium">2.</span> Paste the snippet before &lt;/body&gt;.</li>
                  <li><span className="text-foreground font-medium">3.</span> Publish and refresh your site.</li>
                </ol>
              </div>

              <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="rounded-xl border bg-card p-3 sm:p-4">
                  <p className="text-xs sm:text-sm font-medium flex items-center gap-2 mb-2">
                    <Globe className="h-4 w-4" /> Quick links
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    {platformLinks.map((p) => (
                      <Button key={p.name} variant="outline" size="sm" className="justify-between text-xs" asChild>
                        <a href={p.href} target="_blank" rel="noreferrer">
                          {p.name} <ExternalLink className="h-3 w-3" />
                        </a>
                      </Button>
                    ))}
                  </div>
                </div>
                <div className="rounded-xl border bg-card p-3 sm:p-4 flex flex-col justify-between">
                  <p className="text-xs sm:text-sm font-medium flex items-center gap-2 mb-2">
                    <Sparkles className="h-4 w-4" /> Vibe coding
                  </p>
                  <p className="text-[10px] sm:text-xs text-muted-foreground mb-2">Copy a ready-made prompt for any AI coding tool.</p>
                  <Dialog>
                    <DialogTrigger asChild>
                      <Button variant="secondary" size="sm" className="w-full gap-2" disabled={!chatbotId}>
                        <Sparkles className="h-3.5 w-3.5" /> Get prompt
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="sm:max-w-2xl">
                      <DialogHeader>
                        <DialogTitle>Vibe coding prompt</DialogTitle>
                        <DialogDescription>Copy and paste into any AI coding tool to embed the widget.</DialogDescription>
                      </DialogHeader>
                      <Textarea value={vibePrompt} readOnly className="min-h-[220px] font-mono text-xs" />
                      <div className="flex justify-end">
                        <Button variant="outline" onClick={copyVibePrompt} className="gap-2">
                          {vibeCopied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                          {vibeCopied ? "Copied" : "Copy prompt"}
                        </Button>
                      </div>
                    </DialogContent>
                  </Dialog>
                </div>
              </div>
            </>
          )}
        </CardContent>
      </Card>

      {/* Step 2: Integrations */}
      <Card className="rounded-xl sm:rounded-2xl">
        <CardHeader className="pb-2 px-3 sm:px-6">
          <CardTitle className="text-sm sm:text-base font-body flex items-center gap-2">
            <Zap className="h-4 w-4 text-primary" /> Step 2 — Integrations
            {!canIntegrate && (
              <Badge variant="outline" className="text-[10px] gap-1 ml-2">
                <Lock className="h-3 w-3" /> Growth / Scale
              </Badge>
            )}
          </CardTitle>
        </CardHeader>
        <CardContent className="px-3 sm:px-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Email Notifications Card */}
            <div className={`rounded-xl border p-4 space-y-3 ${!canIntegrate ? "opacity-60" : ""}`}>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="p-1.5 rounded-lg bg-green-500/10">
                    <MessageSquare className="h-4 w-4 text-green-600" />
                  </div>
                  <span className="text-sm font-medium">Email Notifications</span>
                </div>
                {emailConnected && <Badge className="bg-green-500/10 text-green-600 text-[10px]">Connected</Badge>}
              </div>
              <p className="text-xs text-muted-foreground">
                Get instant email alerts when appointments are booked via chat or voice.
              </p>
              {canIntegrate ? (
                <>
                  <div className="space-y-2">
                    <Label className="text-xs">Notification Email</Label>
                    <Input
                      type="email"
                      placeholder="you@example.com"
                      value={notificationEmail}
                      onChange={(e) => setNotificationEmail(e.target.value)}
                      className="text-sm h-9"
                    />
                    <p className="text-[10px] text-muted-foreground">
                      Receive instant booking alerts at this email address.
                    </p>
                  </div>
                  <Button size="sm" onClick={saveEmailNotification} disabled={emailSaving} className="w-full">
                    {emailSaving ? "Saving..." : emailConnected ? "Update Email" : "Enable Notifications"}
                  </Button>
                </>
              ) : (
                <Button size="sm" variant="outline" className="w-full gap-2" onClick={() => navigate("/dashboard/subscription")}>
                  <Lock className="h-3.5 w-3.5" /> Upgrade to Enable
                </Button>
              )}
            </div>

            {/* Shopify Card */}
            <div className={`rounded-xl border p-4 space-y-3 ${!canIntegrate ? "opacity-60" : ""}`}>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="p-1.5 rounded-lg bg-purple-500/10">
                    <ShoppingBag className="h-4 w-4 text-purple-600" />
                  </div>
                  <span className="text-sm font-medium">Shopify Orders</span>
                </div>
                {shopifyConnected && <Badge className="bg-purple-500/10 text-purple-600 text-[10px]">Connected</Badge>}
              </div>
              <p className="text-xs text-muted-foreground">
                Let the AI agent check order status for your customers automatically.
              </p>
              {canIntegrate ? (
                shopifyConnected ? (
                  <>
                    <div className="rounded-lg bg-purple-500/5 p-3 text-xs">
                      <p className="font-medium text-purple-600">✓ Shopify connected</p>
                      <p className="text-muted-foreground mt-1">Store: {shopifyUrl}</p>
                      <p className="text-muted-foreground">Your AI agent can now answer order queries.</p>
                    </div>
                    <Button size="sm" variant="outline" onClick={disconnectShopify} disabled={shopifySaving} className="w-full text-destructive hover:text-destructive">
                      Disconnect Shopify
                    </Button>
                  </>
                ) : (
                  <>
                    <div className="space-y-2">
                      <Label className="text-xs">Your Shopify Store URL</Label>
                      <Input
                        placeholder="https://your-store.myshopify.com"
                        value={shopifyUrl}
                        onChange={(e) => setShopifyUrl(e.target.value)}
                        className="text-sm h-9"
                      />
                    </div>

                    {shopifyStep === "info" ? (
                      <>
                        <div className="rounded-lg bg-muted p-3 text-xs space-y-1.5">
                          <p className="font-medium">How to connect:</p>
                          <ol className="list-decimal ml-4 space-y-1 text-muted-foreground">
                            <li>Click "Authorize" below to open Shopify Admin</li>
                            <li>Go to Settings → Apps → Develop apps</li>
                            <li>Create a new app, enable "read_orders" scope</li>
                            <li>Install and copy the Admin API access token</li>
                            <li>Paste it back here</li>
                          </ol>
                        </div>
                        <Button size="sm" onClick={handleShopifyAuthorize} className="w-full gap-2">
                          <ExternalLink className="h-3.5 w-3.5" /> Authorize on Shopify
                        </Button>
                      </>
                    ) : (
                      <>
                        <div className="space-y-2">
                          <Label className="text-xs">Admin API Access Token</Label>
                          <Input
                            type="password"
                            placeholder="shpat_..."
                            value={shopifyToken}
                            onChange={(e) => setShopifyToken(e.target.value)}
                            className="text-sm h-9"
                          />
                          <p className="text-[10px] text-muted-foreground">
                            Paste the token from Shopify → Your App → API credentials
                          </p>
                        </div>
                        <div className="flex gap-2">
                          <Button size="sm" variant="outline" onClick={() => setShopifyStep("info")} className="flex-1">
                            Back
                          </Button>
                          <Button size="sm" onClick={saveShopify} disabled={shopifySaving} className="flex-1 gap-1">
                            {shopifySaving ? "Connecting..." : "Connect"} <ArrowRight className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                      </>
                    )}
                  </>
                )
              ) : (
                <Button size="sm" variant="outline" className="w-full gap-2" onClick={() => navigate("/dashboard/subscription")}>
                  <Lock className="h-3.5 w-3.5" /> Upgrade to Enable
                </Button>
              )}
            </div>
          </div>

          {!canIntegrate && (
            <div className="mt-3 p-3 rounded-xl border border-dashed bg-muted/30 flex items-center gap-3">
              <Lock className="h-4 w-4 text-muted-foreground shrink-0" />
              <p className="text-xs text-muted-foreground flex-1">
                Integrations are available on <strong>Growth</strong> and <strong>Scale</strong> plans.
              </p>
              <Button size="sm" variant="outline" className="shrink-0 text-xs" onClick={() => navigate("/dashboard/subscription")}>
                Upgrade
              </Button>
            </div>
          )}

          {/* Voice gating info */}
          <div className="mt-4 rounded-xl border p-4">
            <div className="flex items-center gap-2 mb-2">
              <div className="p-1.5 rounded-lg bg-blue-500/10">
                <Phone className="h-4 w-4 text-blue-600" />
              </div>
              <span className="text-sm font-medium">Voice Calls</span>
              {(plan === "growth" || plan === "scale") ? (
                <Badge className="bg-blue-500/10 text-blue-600 text-[10px]">Enabled</Badge>
              ) : (
                <Badge variant="outline" className="text-[10px] gap-1">
                  <Lock className="h-3 w-3" /> Growth / Scale
                </Badge>
              )}
            </div>
            <p className="text-xs text-muted-foreground">
              The voice call button in the chat widget is only visible when your plan is Growth or Scale.
            </p>
            {!(plan === "growth" || plan === "scale") && (
              <Button size="sm" variant="link" className="text-xs p-0 h-auto mt-2" onClick={() => navigate("/dashboard/subscription")}>
                Upgrade to enable voice calls →
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
