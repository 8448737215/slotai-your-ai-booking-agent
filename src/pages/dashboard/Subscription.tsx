import { useSubscription } from "@/hooks/use-subscription";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Check, Zap, Rocket, Building2, Crown, ExternalLink, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import { useEffect } from "react";
import { useSearchParams } from "react-router-dom";

const PLAN_INFO: Record<string, { label: string; icon: typeof Zap; color: string }> = {
  free: { label: "Free", icon: Zap, color: "text-muted-foreground" },
  starter: { label: "Starter", icon: Zap, color: "text-blue-500" },
  growth: { label: "Growth", icon: Rocket, color: "text-green" },
  scale: { label: "Scale", icon: Building2, color: "text-amber-500" },
};

const UPGRADE_OPTIONS = [
  { plan: "starter", price: 19, messages: "4,000", agents: 1, voice: "—" },
  { plan: "growth", price: 49, messages: "10,000", agents: 2, voice: "2 hrs" },
  { plan: "scale", price: 99, messages: "20,000", agents: 3, voice: "10 hrs" },
];

export default function Subscription() {
  const {
    plan, subscribed, loading, isTrialActive, todayMessages, limits, usage,
    createCheckout, openPortal, checkSubscription, trialEnd, subscriptionEnd,
  } = useSubscription();
  const [searchParams] = useSearchParams();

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

  const handleCheckout = async (planName: string) => {
    try {
      await createCheckout(planName);
    } catch {
      toast.error("Failed to create checkout. Please try again.");
    }
  };

  return (
    <div className="space-y-6">
      {/* Current Plan */}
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

          {/* Usage Stats */}
          <div className="space-y-4">
            <div>
              <div className="flex justify-between text-sm mb-1.5">
                <span className="text-muted-foreground">Messages this month</span>
                <span className="font-medium">{messagesUsed.toLocaleString()} / {monthlyLimit.toLocaleString()}</span>
              </div>
              <Progress value={usagePercent} className="h-2" />
            </div>

            {plan === "free" && (
              <div>
                <div className="flex justify-between text-sm mb-1.5">
                  <span className="text-muted-foreground">Messages today</span>
                  <span className="font-medium">{todayMessages} / 20</span>
                </div>
                <Progress value={(todayMessages / 20) * 100} className="h-2" />
              </div>
            )}

            <div className="grid grid-cols-3 gap-3 pt-2">
              <div className="bg-muted rounded-xl p-3 text-center">
                <p className="text-2xl font-heading">{limits.agents}</p>
                <p className="text-xs text-muted-foreground">AI Agents</p>
              </div>
              <div className="bg-muted rounded-xl p-3 text-center">
                <p className="text-2xl font-heading">{monthlyLimit >= 20000 ? "20K" : monthlyLimit >= 10000 ? "10K" : monthlyLimit >= 4000 ? "4K" : "100"}</p>
                <p className="text-xs text-muted-foreground">Msg Limit</p>
              </div>
              <div className="bg-muted rounded-xl p-3 text-center">
                <p className="text-2xl font-heading">{limits.voiceHours}h</p>
                <p className="text-xs text-muted-foreground">Voice Hours</p>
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
              <Card key={opt.plan} className="rounded-2xl">
                <CardContent className="pt-5 space-y-3">
                  <div className="flex items-center justify-between">
                    <h4 className="font-semibold capitalize">{opt.plan}</h4>
                    <span className="text-lg font-heading">${opt.price}<span className="text-xs text-muted-foreground">/mo</span></span>
                  </div>
                  <ul className="space-y-1.5 text-sm">
                    <li className="flex items-center gap-2"><Check className="h-3.5 w-3.5 text-green" />{opt.agents} AI agent{opt.agents > 1 ? "s" : ""}</li>
                    <li className="flex items-center gap-2"><Check className="h-3.5 w-3.5 text-green" />{opt.messages} msgs/mo</li>
                    <li className="flex items-center gap-2"><Check className="h-3.5 w-3.5 text-green" />{opt.voice} voice</li>
                  </ul>
                  <Button className="w-full rounded-xl" onClick={() => handleCheckout(opt.plan)}>
                    Start 7-Day Free Trial
                  </Button>
                  <p className="text-xs text-center text-muted-foreground">No charge for 7 days</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
