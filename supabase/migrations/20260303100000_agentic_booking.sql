-- Migration: Add blocked_slots table + add service_name text to appointments for agentic booking

-- BLOCKED SLOTS — for business owners to block specific dates/times
CREATE TABLE IF NOT EXISTS public.blocked_slots (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  business_id UUID REFERENCES public.businesses(id) ON DELETE CASCADE NOT NULL,
  slot_date DATE NOT NULL,
  slot_time TIME NOT NULL,
  reason TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Add service_name text column to appointments for tool-based bookings (no FK needed)
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'appointments' AND column_name = 'service_name') THEN
    ALTER TABLE public.appointments ADD COLUMN service_name TEXT;
  END IF;
END $$;

-- Add session_id to appointments for linking to chat conversations
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'appointments' AND column_name = 'session_id') THEN
    ALTER TABLE public.appointments ADD COLUMN session_id TEXT;
  END IF;
END $$;

-- RLS for blocked_slots
ALTER TABLE public.blocked_slots ENABLE ROW LEVEL SECURITY;

-- Business owner can manage their own blocked slots
CREATE POLICY "owner_all_blocked_slots" ON public.blocked_slots
  FOR ALL USING (
    business_id IN (SELECT id FROM public.businesses WHERE user_id = auth.uid())
  );

-- Service role can manage all blocked_slots (for edge functions)
CREATE POLICY "service_role_all_blocked_slots" ON public.blocked_slots
  FOR ALL USING (auth.role() = 'service_role');

-- RLS for appointments (if not already set)
DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE tablename = 'appointments' AND policyname = 'owner_all_appointments'
  ) THEN
    ALTER TABLE public.appointments ENABLE ROW LEVEL SECURITY;

    EXECUTE 'CREATE POLICY "owner_all_appointments" ON public.appointments FOR ALL USING (business_id IN (SELECT id FROM public.businesses WHERE user_id = auth.uid()))';
    EXECUTE 'CREATE POLICY "service_role_all_appointments" ON public.appointments FOR ALL USING (auth.role() = ''service_role'')';
  END IF;
END $$;
