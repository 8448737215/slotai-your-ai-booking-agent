import { useSubscription } from "@/hooks/use-subscription";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  Check, Zap, Rocket, Building2, Crown, ExternalLink, RefreshCw,
  AlertTriangle, Phone, MessageSquare, ShoppingBag, Palette, Lock, Bot
} from "lucide-react";
import { toast } from "sonner";
import { useEffect } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";

const PLAN_INFO: Record<string, { label: string; icon: typeof Zap; color: string }> = {
  free: { label: "Free", icon: Zap, color: "text-muted-foreground" },
  starter: { label: "Starter", icon: Zap, color: "text-blue-500" },
  growth: { label: "Growth", icon: Rocket, color: "text-green" },
  scale: { label: "Scale", icon: Building2, color: "text-amber-500" },
};

const PLAN_FEATURES: Record<string, string[]> = {
  free: ["1 AI Agent", "100 msgs/mo", "20 msgs/day", "Widget branding", "Basic dashboard"],
  starter: ["1 AI Agent", "4,000 msgs/mo", "Widget branding", "Full analytics", "Email support"],
  growth: ["2 AI Agents", "10,000 msgs/mo", "2 hrs voice/mo", "WhatsApp notifications", "Shopify integration", "Widget branding", "Priority support"],
  scale: ["3 AI Agents", "20,000 msgs/mo", "10 hrs voice/mo", "WhatsApp notifications", "Shopify integration", "Widget branding", "White-label", "Dedicated manager", "API access"],
};

const UPGRADE_OPTIONS = [
  { plan: "starter", price: 19, messages: "4,000", agents: 1, voice: "—", integrations: false },
  { plan: "growth", price: 49, messages: "10,000", agents: 2, voice: "2 hrs", integrations: true },
  { plan: "scale", price: 99, messages: "20,000", agents: 3, voice: "10 hrs", integrations: true },
];

export default function Subscription() {
  const {
    plan, subscribed, loading, isTrialActive, todayMessages, limits, usage,
    createCheckout, openPortal, checkSubscription, trialEnd, subscriptionEnd,
  } = useSubscription();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  useEffect(() => {
    if (searchParams.get("success") === "true") {
      toast.success("Subscription activated! Refreshing status...");
      setTimeout(() => checkSubscription(), 2000);
    }
    if (searchParams.get("canceled") === "true") {
      toast.info("Checkout canceled.");
    }
  }, [searchParams, checkSubscription]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="animate-spin h-8 w-8 border-2 border-foreground border-t-transparent rounded-full" />
      </div>
    );
  }

  const info = PLAN_INFO[plan] || PLAN_INFO.free;
  const Icon = info.icon;
  const messagesUsed = usage?.messages_used || 0;
  const monthlyLimit = limits.monthly;
  const usagePercent = Math.min((messagesUsed / monthlyLimit) * 100, 100);
  const voiceUsed = usage?.voice_minutes_used || 0;
  const voiceLimit = limits.voiceHours * 60; // convert hours to minutes
  const voicePercent = voiceLimit > 0 ? Math.min((voiceUsed / voiceLimit) * 100, 100) : 0;
  const isMessagesFull = usagePercent >= 100;
  const isVoiceFull = voiceLimit > 0 && voicePercent >= 100;
  const isDailyFull = plan === "free" && todayMessages >= 20;

  const handleCheckout = async (planName: string) => {
    try {
      await createCheckout(planName);
    } catch {
      toast.error("Failed to create checkout. Please try again.");
    }
  };

  return (
    <div className="space-y-6">
      {/* Limit Exceeded Banner */}
      {(isMessagesFull || isVoiceFull || isDailyFull) && (
        <div className="rounded-2xl border-2 border-destructive/50 bg-destructive/5 p-4 sm:p-6 flex flex-col sm:flex-row items-start sm:items-center gap-4">
          <div className="p-3 rounded-xl bg-destructive/10">
            <AlertTriangle className="h-6 w-6 text-destructive" />
          </div>
          <div className="flex-1">
            <h3 className="font-semibold text-destructive">
              {isMessagesFull ? "Monthly message limit reached!" : isDailyFull ? "Daily message limit reached!" : "Voice hours exhausted!"}
            </h3>
            <p className="text-sm text-muted-foreground mt-1">
              {isMessagesFull
                ? `You've used all ${monthlyLimit.toLocaleString()} messages. Your AI agent can't respond until next month or you upgrade.`
                : isDailyFull
                ? "You've used all 20 daily messages. Upgrade to remove daily limits."
                : "You've used all voice calling hours. Upgrade for more."}
            </p>
          </div>
          <Button
            className="rounded-xl shrink-0"
            onClick={() => {
              const el = document.getElementById("upgrade-section");
              el?.scrollIntoView({ behavior: "smooth" });
            }}
          >
            <Crown className="h-4 w-4 mr-2" /> Upgrade Now
          </Button>
        </div>
      )}

      {/* Current Plan Card */}
      <Card className="rounded-2xl">
        <CardContent className="pt-6">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className={`p-2 rounded-xl bg-muted ${info.color}`}>
                <Icon className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-semibold text-lg">{info.label} Plan</h3>
                <p className="text-sm text-muted-foreground">
                  {isTrialActive && trialEnd
                    ? `Trial ends ${new Date(trialEnd).toLocaleDateString()}`
                    : subscribed && subscriptionEnd
                    ? `Renews ${new Date(subscriptionEnd).toLocaleDateString()}`
                    : "Free forever"}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {isTrialActive && (
                <Badge variant="outline" className="text-green border-green/30">Trial Active</Badge>
              )}
              <Button variant="ghost" size="icon" onClick={() => checkSubscription()} title="Refresh">
                <RefreshCw className="h-4 w-4" />
              </Button>
            </div>
          </div>

          {/* Plan Features */}
          <div className="mb-6 p-4 rounded-xl bg-muted/50 border">
            <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground mb-3">What's included</p>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {(PLAN_FEATURES[plan] || PLAN_FEATURES.free).map((f) => (
                <div key={f} className="flex items-center gap-2 text-sm">
                  <Check className="h-3.5 w-3.5 text-green shrink-0" />
                  <span>{f}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Usage Stats */}
          <div className="space-y-4">
            {/* Monthly Messages */}
            <div>
              <div className="flex justify-between text-sm mb-1.5">
                <span className="text-muted-foreground flex items-center gap-1.5">
                  <MessageSquare className="h-3.5 w-3.5" /> Messages this month
                </span>
                <span className={`font-medium ${isMessagesFull ? "text-destructive" : ""}`}>
                  {messagesUsed.toLocaleString()} / {monthlyLimit.toLocaleString()}
                  {isMessagesFull && " ⚠️"}
                </span>
              </div>
              <Progress value={usagePercent} className={`h-2.5 ${isMessagesFull ? "[&>div]:bg-destructive" : ""}`} />
            </div>

            {/* Daily Messages (free only) */}
            {plan === "free" && (
              <div>
                <div className="flex justify-between text-sm mb-1.5">
                  <span className="text-muted-foreground flex items-center gap-1.5">
                    <MessageSquare className="h-3.5 w-3.5" /> Messages today
                  </span>
                  <span className={`font-medium ${isDailyFull ? "text-destructive" : ""}`}>
                    {todayMessages} / 20
                    {isDailyFull && " ⚠️"}
                  </span>
                </div>
                <Progress value={(todayMessages / 20) * 100} className={`h-2.5 ${isDailyFull ? "[&>div]:bg-destructive" : ""}`} />
              </div>
            )}

            {/* Voice Hours */}
            <div>
              <div className="flex justify-between text-sm mb-1.5">
                <span className="text-muted-foreground flex items-center gap-1.5">
                  <Phone className="h-3.5 w-3.5" /> Voice minutes this month
                </span>
                <span className={`font-medium ${isVoiceFull ? "text-destructive" : ""}`}>
                  {voiceLimit > 0
                    ? `${Math.round(voiceUsed)} / ${voiceLimit} min`
                    : "Not available"}
                  {isVoiceFull && " ⚠️"}
                </span>
              </div>
              {voiceLimit > 0 ? (
                <Progress value={voicePercent} className={`h-2.5 ${isVoiceFull ? "[&>div]:bg-destructive" : ""}`} />
              ) : (
                <div className="h-2.5 w-full rounded-full bg-muted flex items-center justify-center">
                  <span className="text-[9px] text-muted-foreground">Upgrade to Growth or Scale</span>
                </div>
              )}
            </div>

            {/* Quick Stats Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
              <div className="bg-muted rounded-xl p-3 text-center">
                <Bot className="h-4 w-4 mx-auto mb-1 text-muted-foreground" />
                <p className="text-2xl font-heading">{limits.agents}</p>
                <p className="text-xs text-muted-foreground">AI Agents</p>
              </div>
              <div className="bg-muted rounded-xl p-3 text-center">
                <MessageSquare className="h-4 w-4 mx-auto mb-1 text-muted-foreground" />
                <p className="text-2xl font-heading">{monthlyLimit >= 20000 ? "20K" : monthlyLimit >= 10000 ? "10K" : monthlyLimit >= 4000 ? "4K" : "100"}</p>
                <p className="text-xs text-muted-foreground">Msg Limit</p>
              </div>
              <div className="bg-muted rounded-xl p-3 text-center">
                <Phone className="h-4 w-4 mx-auto mb-1 text-muted-foreground" />
                <p className="text-2xl font-heading">{limits.voiceHours}h</p>
                <p className="text-xs text-muted-foreground">Voice Hours</p>
              </div>
              <div className="bg-muted rounded-xl p-3 text-center">
                <Palette className="h-4 w-4 mx-auto mb-1 text-muted-foreground" />
                <p className="text-2xl font-heading">✓</p>
                <p className="text-xs text-muted-foreground">Branding</p>
              </div>
            </div>

            {/* Integrations Status */}
            <div className="grid grid-cols-2 gap-3 pt-1">
              <div className={`rounded-xl border p-3 flex items-center gap-3 ${(plan === "growth" || plan === "scale") ? "" : "opacity-50"}`}>
                <div className="p-1.5 rounded-lg bg-green-500/10">
                  <MessageSquare className="h-4 w-4 text-green-600" />
                </div>
                <div>
                  <p className="text-sm font-medium">WhatsApp</p>
                  <p className="text-xs text-muted-foreground">
                    {(plan === "growth" || plan === "scale") ? "Available" : "Growth+ only"}
                  </p>
                </div>
                {!(plan === "growth" || plan === "scale") && <Lock className="h-3.5 w-3.5 text-muted-foreground ml-auto" />}
              </div>
              <div className={`rounded-xl border p-3 flex items-center gap-3 ${(plan === "growth" || plan === "scale") ? "" : "opacity-50"}`}>
                <div className="p-1.5 rounded-lg bg-purple-500/10">
                  <ShoppingBag className="h-4 w-4 text-purple-600" />
                </div>
                <div>
                  <p className="text-sm font-medium">Shopify</p>
                  <p className="text-xs text-muted-foreground">
                    {(plan === "growth" || plan === "scale") ? "Available" : "Growth+ only"}
                  </p>
                </div>
                {!(plan === "growth" || plan === "scale") && <Lock className="h-3.5 w-3.5 text-muted-foreground ml-auto" />}
              </div>
            </div>
          </div>

          {/* Manage subscription button for paid users */}
          {subscribed && (
            <Button variant="outline" className="rounded-xl mt-4 gap-2" onClick={() => openPortal()}>
              <ExternalLink className="h-4 w-4" /> Manage Subscription
            </Button>
          )}
        </CardContent>
      </Card>

      {/* Upgrade Options */}
      <div id="upgrade-section">
        {plan !== "scale" && (
          <div>
            <h3 className="font-semibold mb-3 flex items-center gap-2">
              <Crown className="h-4 w-4 text-amber-500" /> Upgrade Your Plan
            </h3>
            <div className="grid sm:grid-cols-3 gap-4">
              {UPGRADE_OPTIONS.filter((o) => {
                const order = ["free", "starter", "growth", "scale"];
                return order.indexOf(o.plan) > order.indexOf(plan);
              }).map((opt) => (
                <Card key={opt.plan} className={`rounded-2xl ${opt.plan === "growth" ? "border-primary border-2 shadow-lg" : ""}`}>
                  <CardContent className="pt-5 space-y-3">
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="font-semibold capitalize">{opt.plan}</h4>
                        {opt.plan === "growth" && (
                          <Badge className="bg-primary/10 text-primary text-[10px] mt-1">Most Popular</Badge>
                        )}
                      </div>
                      <span className="text-lg font-heading">${opt.price}<span className="text-xs text-muted-foreground">/mo</span></span>
                    </div>
                    <ul className="space-y-1.5 text-sm">
                      <li className="flex items-center gap-2"><Check className="h-3.5 w-3.5 text-green" />{opt.agents} AI agent{opt.agents > 1 ? "s" : ""}</li>
                      <li className="flex items-center gap-2"><Check className="h-3.5 w-3.5 text-green" />{opt.messages} msgs/mo</li>
                      <li className="flex items-center gap-2"><Check className="h-3.5 w-3.5 text-green" />{opt.voice} voice</li>
                      <li className="flex items-center gap-2"><Check className="h-3.5 w-3.5 text-green" />Widget branding</li>
                      {opt.integrations && (
                        <>
                          <li className="flex items-center gap-2"><Check className="h-3.5 w-3.5 text-green" />WhatsApp alerts</li>
                          <li className="flex items-center gap-2"><Check className="h-3.5 w-3.5 text-green" />Shopify integration</li>
                        </>
                      )}
                    </ul>
                    <Button className="w-full rounded-xl" onClick={() => handleCheckout(opt.plan)}>
                      {(isMessagesFull || isVoiceFull || isDailyFull) ? "Upgrade Now" : "Start 7-Day Free Trial"}
                    </Button>
                    {!(isMessagesFull || isVoiceFull || isDailyFull) && (
                      <p className="text-xs text-center text-muted-foreground">No charge for 7 days</p>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}

        {plan === "scale" && (
          <Card className="rounded-2xl">
            <CardContent className="pt-6 text-center py-8">
              <Crown className="h-8 w-8 text-amber-500 mx-auto mb-3" />
              <h3 className="font-semibold text-lg">You're on the Scale plan!</h3>
              <p className="text-sm text-muted-foreground mt-1">You have access to everything SlotAI offers.</p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
