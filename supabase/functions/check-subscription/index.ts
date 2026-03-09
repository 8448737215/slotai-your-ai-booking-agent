import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import Stripe from "https://esm.sh/stripe@18.5.0";
import { createClient } from "npm:@supabase/supabase-js@2.57.2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

// Special accounts with full access (bypass Stripe)
const SPECIAL_ACCOUNTS: Record<string, string> = {
  "pramod707015@gmail.com": "scale",
};

const PRODUCT_TO_PLAN: Record<string, string> = {
  prod_U6zcdxDxu3ySWU: "starter",
  prod_U6zdN104jNDm8r: "growth",
  prod_U6zdXnowObFfOz: "scale",
};

const PLAN_LIMITS: Record<string, { monthly: number; daily: number; agents: number; voiceHours: number }> = {
  free: { monthly: 100, daily: 20, agents: 1, voiceHours: 0 },
  starter: { monthly: 4000, daily: 0, agents: 1, voiceHours: 0 },
  growth: { monthly: 10000, daily: 0, agents: 2, voiceHours: 2 },
  scale: { monthly: 20000, daily: 0, agents: 3, voiceHours: 10 },
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  const supabaseAdmin = createClient(
    Deno.env.get("SUPABASE_URL") ?? "",
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
    { auth: { persistSession: false } }
  );

  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) throw new Error("No authorization header");

    const token = authHeader.replace("Bearer ", "");
    const { data: userData, error: userError } = await supabaseAdmin.auth.getUser(token);
    if (userError) throw new Error(`Auth error: ${userError.message}`);
    const user = userData.user;
    if (!user?.email) throw new Error("User not authenticated");

    // Check special accounts first (bypass Stripe)
    if (SPECIAL_ACCOUNTS[user.email]) {
      const plan = SPECIAL_ACCOUNTS[user.email];
      const limits = PLAN_LIMITS[plan] || PLAN_LIMITS.free;
      await syncSubscription(supabaseAdmin, user.id, plan, null, null);
      console.log(`[check-subscription] Special account ${user.email} → ${plan}`);
      return new Response(JSON.stringify({
        subscribed: true,
        plan,
        status: "active",
        special_account: true,
      }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const stripe = new Stripe(Deno.env.get("STRIPE_SECRET_KEY") || "", {
      apiVersion: "2025-08-27.basil",
    });

    const customers = await stripe.customers.list({ email: user.email, limit: 1 });
    if (customers.data.length === 0) {
      // No Stripe customer = free plan
      await syncSubscription(supabaseAdmin, user.id, "free", null, null);
      return new Response(JSON.stringify({ subscribed: false, plan: "free" }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const customerId = customers.data[0].id;
    
    // Check active or trialing subscriptions
    const subscriptions = await stripe.subscriptions.list({
      customer: customerId,
      status: "active",
      limit: 1,
    });

    let subs = subscriptions.data;
    if (subs.length === 0) {
      const trialingSubs = await stripe.subscriptions.list({
        customer: customerId,
        status: "trialing",
        limit: 1,
      });
      subs = trialingSubs.data;
    }

    if (subs.length === 0) {
      await syncSubscription(supabaseAdmin, user.id, "free", null, null);
      return new Response(JSON.stringify({ subscribed: false, plan: "free" }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const sub = subs[0];
    const productId = sub.items.data[0].price.product as string;
    const plan = PRODUCT_TO_PLAN[productId] || "free";
    const subscriptionEnd = new Date(sub.current_period_end * 1000).toISOString();
    const trialEnd = sub.trial_end ? new Date(sub.trial_end * 1000).toISOString() : null;

    await syncSubscription(supabaseAdmin, user.id, plan, subscriptionEnd, trialEnd);

    return new Response(JSON.stringify({
      subscribed: true,
      plan,
      product_id: productId,
      subscription_end: subscriptionEnd,
      trial_end: trialEnd,
      status: sub.status,
    }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("[check-subscription] Error:", error);
    return new Response(JSON.stringify({ error: (error as Error).message }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 500,
    });
  }
});

// deno-lint-ignore no-explicit-any
async function syncSubscription(admin: any, userId: string, plan: string, periodEnd: string | null, trialEnd: string | null) {
  const limits = PLAN_LIMITS[plan] || PLAN_LIMITS.free;
  await admin.from("subscriptions").upsert({
    user_id: userId,
    plan,
    status: trialEnd && new Date(trialEnd) > new Date() ? "trialing" : plan === "free" ? "active" : "active",
    trial_ends_at: trialEnd,
    current_period_end: periodEnd,
    monthly_message_limit: limits.monthly,
    daily_message_limit: limits.daily,
    max_agents: limits.agents,
    voice_hours_limit: limits.voiceHours,
    updated_at: new Date().toISOString(),
  }, { onConflict: "user_id" });
}
