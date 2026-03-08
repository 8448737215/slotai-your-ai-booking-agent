import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";

export interface Subscription {
  id: string;
  plan: "free" | "starter" | "growth" | "scale";
  status: string;
  trial_started_at: string | null;
  trial_ends_at: string | null;
  current_period_start: string | null;
  current_period_end: string | null;
  monthly_message_limit: number;
  daily_message_limit: number;
  max_agents: number;
  voice_hours_limit: number;
}

export interface Usage {
  messages_used: number;
  daily_messages: Record<string, number>;
  voice_minutes_used: number;
}

const PLAN_LIMITS = {
  free: { monthly: 100, daily: 20, agents: 1, voiceHours: 0 },
  starter: { monthly: 4000, daily: 0, agents: 1, voiceHours: 0 },
  growth: { monthly: 10000, daily: 0, agents: 2, voiceHours: 2 },
  scale: { monthly: 20000, daily: 0, agents: 3, voiceHours: 10 },
};

export function useSubscription() {
  const { user } = useAuth();
  const [subscription, setSubscription] = useState<Subscription | null>(null);
  const [usage, setUsage] = useState<Usage | null>(null);
  const [loading, setLoading] = useState(true);

  const isTrialActive = subscription?.trial_ends_at
    ? new Date(subscription.trial_ends_at) > new Date()
    : false;

  const todayKey = new Date().toISOString().split("T")[0];
  const todayMessages = usage?.daily_messages?.[todayKey] || 0;
  const plan = subscription?.plan || "free";
  const limits = PLAN_LIMITS[plan];

  const isMonthlyLimitReached = (usage?.messages_used || 0) >= (subscription?.monthly_message_limit || limits.monthly);
  const isDailyLimitReached = plan === "free" && todayMessages >= (subscription?.daily_message_limit || limits.daily);
  const isLimitReached = isMonthlyLimitReached || isDailyLimitReached;

  useEffect(() => {
    if (!user) return;

    const fetch = async () => {
      // Fetch subscription
      const { data: sub } = await supabase
        .from("subscriptions")
        .select("*")
        .eq("user_id", user.id)
        .maybeSingle();

      if (sub) {
        setSubscription(sub as unknown as Subscription);
      } else {
        // Auto-create free subscription if missing
        const { data: newSub } = await supabase
          .from("subscriptions")
          .insert({ user_id: user.id })
          .select()
          .single();
        if (newSub) setSubscription(newSub as unknown as Subscription);
      }

      // Fetch usage for current month
      const month = new Date().toISOString().slice(0, 7);
      const { data: bizRows } = await supabase
        .from("businesses")
        .select("id")
        .eq("user_id", user.id)
        .limit(1);

      if (bizRows?.[0]) {
        const { data: usageRow } = await supabase
          .from("usage")
          .select("*")
          .eq("business_id", bizRows[0].id)
          .eq("month", month)
          .maybeSingle();

        if (usageRow) {
          setUsage(usageRow as unknown as Usage);
        }
      }

      setLoading(false);
    };

    fetch();
  }, [user]);

  const upgradePlan = async (newPlan: "starter" | "growth" | "scale") => {
    if (!user) return;
    const newLimits = PLAN_LIMITS[newPlan];
    const now = new Date();
    const trialEnd = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);

    const { data, error } = await supabase
      .from("subscriptions")
      .update({
        plan: newPlan,
        status: "trialing",
        trial_started_at: now.toISOString(),
        trial_ends_at: trialEnd.toISOString(),
        monthly_message_limit: newLimits.monthly,
        daily_message_limit: 0,
        max_agents: newLimits.agents,
        voice_hours_limit: newLimits.voiceHours,
        updated_at: now.toISOString(),
      })
      .eq("user_id", user.id)
      .select()
      .single();

    if (!error && data) {
      setSubscription(data as unknown as Subscription);
    }
    return { data, error };
  };

  return {
    subscription,
    usage,
    loading,
    isTrialActive,
    isLimitReached,
    isMonthlyLimitReached,
    isDailyLimitReached,
    todayMessages,
    limits,
    upgradePlan,
  };
}
