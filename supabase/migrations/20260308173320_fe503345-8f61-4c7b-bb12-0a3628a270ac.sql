
-- Subscription plans enum
CREATE TYPE public.plan_type AS ENUM ('free', 'starter', 'growth', 'scale');

-- Subscriptions table
CREATE TABLE public.subscriptions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  plan plan_type NOT NULL DEFAULT 'free',
  status text NOT NULL DEFAULT 'active',
  trial_started_at timestamp with time zone,
  trial_ends_at timestamp with time zone,
  current_period_start timestamp with time zone DEFAULT now(),
  current_period_end timestamp with time zone DEFAULT (now() + interval '30 days'),
  monthly_message_limit integer NOT NULL DEFAULT 100,
  daily_message_limit integer NOT NULL DEFAULT 20,
  max_agents integer NOT NULL DEFAULT 1,
  voice_hours_limit numeric NOT NULL DEFAULT 0,
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now(),
  UNIQUE(user_id)
);

-- Usage tracking table
CREATE TABLE public.usage (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  business_id uuid NOT NULL REFERENCES public.businesses(id) ON DELETE CASCADE,
  month text NOT NULL DEFAULT to_char(now(), 'YYYY-MM'),
  messages_used integer NOT NULL DEFAULT 0,
  daily_messages jsonb NOT NULL DEFAULT '{}',
  voice_minutes_used numeric NOT NULL DEFAULT 0,
  updated_at timestamp with time zone DEFAULT now(),
  UNIQUE(business_id, month)
);

-- RLS for subscriptions
ALTER TABLE public.subscriptions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "owner_all_subscriptions" ON public.subscriptions FOR ALL TO authenticated
  USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

-- RLS for usage
ALTER TABLE public.usage ENABLE ROW LEVEL SECURITY;
CREATE POLICY "owner_all_usage" ON public.usage FOR ALL TO authenticated
  USING (business_id IN (SELECT get_user_business_ids(auth.uid())));

-- Service role access for edge functions
CREATE POLICY "service_role_subscriptions" ON public.subscriptions FOR ALL TO service_role
  USING (true) WITH CHECK (true);
CREATE POLICY "service_role_usage" ON public.usage FOR ALL TO service_role
  USING (true) WITH CHECK (true);

-- Auto-create subscription on user signup
CREATE OR REPLACE FUNCTION public.handle_new_subscription()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.subscriptions (user_id, plan, monthly_message_limit, daily_message_limit, max_agents, voice_hours_limit)
  VALUES (NEW.id, 'free', 100, 20, 1, 0)
  ON CONFLICT (user_id) DO NOTHING;
  RETURN NEW;
END;
$$;

CREATE TRIGGER on_auth_user_created_subscription
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_subscription();
