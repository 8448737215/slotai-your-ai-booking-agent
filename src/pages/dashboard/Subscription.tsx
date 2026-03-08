import { useSubscription } from "@/hooks/use-subscription";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Check, Zap, Rocket, Building2, Crown } from "lucide-react";
import { toast } from "sonner";

const PLAN_INFO = {
  free: { label: "Free", icon: Zap, color: "text-muted-foreground" },
  starter: { label: "Starter", icon: Zap, color: "text-blue-500" },
  growth: { label: "Growth", icon: Rocket, color: "text-green" },
  scale: { label: "Scale", icon: Building2, color: "text-amber-500" },
};

const UPGRADE_OPTIONS = [
  { plan: "starter" as const, price: 19, messages: "4,000", agents: 1, voice: "—" },
  { plan: "growth" as const, price: 49, messages: "10,000", agents: 2, voice: "2 hrs" },
  { plan: "scale" as const, price: 99, messages: "20,000", agents: 3, voice: "10 hrs" },
];

export default function Subscription() {
  const { subscription, usage, loading, isTrialActive, todayMessages, limits } = useSubscription();

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="animate-spin h-8 w-8 border-2 border-foreground border-t-transparent rounded-full" />
      </div>
    );
  }

  const plan = subscription?.plan || "free";
  const info = PLAN_INFO[plan];
  const Icon = info.icon;
  const messagesUsed = usage?.messages_used || 0;
  const monthlyLimit = subscription?.monthly_message_limit || limits.monthly;
  const usagePercent = Math.min((messagesUsed / monthlyLimit) * 100, 100);

  const handleUpgrade = async (newPlan: "starter" | "growth" | "scale") => {
    const { useSubscription: useSub } = await import("@/hooks/use-subscription");
    // Re-use the hook's upgradePlan isn't possible outside component, so we call supabase directly
    const { supabase } = await import("@/integrations/supabase/client");
    const { useAuth } = await import("@/contexts/AuthContext");
    // This is a simplified approach - in production, use Stripe/Polar checkout
    toast.info("Payment integration coming soon! Plan will be upgraded with 7-day trial.");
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
                  {isTrialActive && subscription?.trial_ends_at
                    ? `Trial ends ${new Date(subscription.trial_ends_at).toLocaleDateString()}`
                    : plan === "free"
                    ? "Free forever"
                    : `$${plan === "starter" ? 19 : plan === "growth" ? 49 : 99}/month`}
                </p>
              </div>
            </div>
            {isTrialActive && (
              <Badge variant="outline" className="text-green border-green/30">
                Trial Active
              </Badge>
            )}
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
                  <span className="font-medium">{todayMessages} / {subscription?.daily_message_limit || 20}</span>
                </div>
                <Progress value={(todayMessages / (subscription?.daily_message_limit || 20)) * 100} className="h-2" />
              </div>
            )}

            <div className="grid grid-cols-3 gap-3 pt-2">
              <div className="bg-muted rounded-xl p-3 text-center">
                <p className="text-2xl font-heading">{subscription?.max_agents || 1}</p>
                <p className="text-xs text-muted-foreground">AI Agents</p>
              </div>
              <div className="bg-muted rounded-xl p-3 text-center">
                <p className="text-2xl font-heading">{monthlyLimit >= 20000 ? "20K" : monthlyLimit >= 10000 ? "10K" : monthlyLimit >= 4000 ? "4K" : "100"}</p>
                <p className="text-xs text-muted-foreground">Msg Limit</p>
              </div>
              <div className="bg-muted rounded-xl p-3 text-center">
                <p className="text-2xl font-heading">{subscription?.voice_hours_limit || 0}h</p>
                <p className="text-xs text-muted-foreground">Voice Hours</p>
              </div>
            </div>
          </div>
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
                  <Button
                    className="w-full rounded-xl"
                    onClick={() => handleUpgrade(opt.plan)}
                  >
                    Start 7-Day Trial
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
