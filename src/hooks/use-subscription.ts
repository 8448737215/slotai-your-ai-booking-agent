import { useEffect, useState, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";

export interface SubscriptionState {
  plan: "free" | "starter" | "growth" | "scale";
  subscribed: boolean;
  status: string;
  trialEnd: string | null;
  subscriptionEnd: string | null;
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
  const isMasterAdmin = user?.email?.includes("pramod707015") || false;
  const [sub, setSub] = useState<SubscriptionState>({ plan: "free", subscribed: false, status: "active", trialEnd: null, subscriptionEnd: null });
  const [usage, setUsage] = useState<Usage | null>(null);
  const [loading, setLoading] = useState(true);

  const checkSubscription = useCallback(async () => {
    if (!user) return;
    try {
      const { data, error } = await supabase.functions.invoke("check-subscription");
      if (!error && data) {
        setSub({
          plan: data.plan || "free",
          subscribed: data.subscribed || false,
          status: data.status || "active",
          trialEnd: data.trial_end || null,
          subscriptionEnd: data.subscription_end || null,
        });
      }
    } catch (e) {
      console.error("check-subscription error:", e);
    }
  }, [user]);

  useEffect(() => {
    if (!user) return;

    const init = async () => {
      await checkSubscription();

      // Fetch usage
      const month = new Date().toISOString().slice(0, 7);
      const { data: bizRows } = await supabase.from("businesses").select("id").eq("user_id", user.id).limit(1);
      if (bizRows?.[0]) {
        const { data: usageRow } = await supabase.from("usage").select("*").eq("business_id", bizRows[0].id).eq("month", month).maybeSingle();
        if (usageRow) setUsage(usageRow as unknown as Usage);
      }
      setLoading(false);
    };

    init();

    // Auto-refresh every 60s
    const interval = setInterval(checkSubscription, 60000);
    return () => clearInterval(interval);
  }, [user, checkSubscription]);

  const todayKey = new Date().toISOString().split("T")[0];
  const todayMessages = usage?.daily_messages?.[todayKey] || 0;
  
  const effectivePlan = isMasterAdmin ? "growth" : sub.plan;
  const limits = isMasterAdmin 
    ? { monthly: 9999999, daily: 0, agents: 999, voiceHours: 999 } 
    : PLAN_LIMITS[effectivePlan];
    
  const isTrialActive = isMasterAdmin ? true : (sub.trialEnd ? new Date(sub.trialEnd) > new Date() : false);
  const isSubscribed = isMasterAdmin ? true : sub.subscribed;

  const createCheckout = async (plan: string) => {
    // Open blank window BEFORE async call to prevent popup blocker
    const win = window.open("", "_blank");
    try {
      const { data, error } = await supabase.functions.invoke("create-checkout", { body: { plan } });
      if (error) {
        win?.close();
        throw error;
      }
      if (data?.url && win) {
        win.location.href = data.url;
      } else {
        win?.close();
      }
      return data;
    } catch (e) {
      win?.close();
      throw e;
    }
  };

  const openPortal = async () => {
    const { data, error } = await supabase.functions.invoke("customer-portal");
    if (error) throw error;
    if (data?.url) window.open(data.url, "_blank");
    return data;
  };

  return {
    plan: effectivePlan,
    subscribed: isSubscribed,
    status: isMasterAdmin ? "active" : sub.status,
    trialEnd: sub.trialEnd,
    subscriptionEnd: isMasterAdmin ? new Date(Date.now() + 315360000000).toISOString() : sub.subscriptionEnd,
    usage,
    loading,
    isTrialActive,
    todayMessages,
    limits,
    createCheckout,
    openPortal,
    checkSubscription,
  };
}
