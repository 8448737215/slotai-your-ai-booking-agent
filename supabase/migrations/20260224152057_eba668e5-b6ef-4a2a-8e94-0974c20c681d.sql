
-- Security definer functions
CREATE OR REPLACE FUNCTION public.get_user_business_ids(_user_id uuid)
RETURNS SETOF uuid
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public
AS $$ SELECT id FROM public.businesses WHERE user_id = _user_id $$;

CREATE OR REPLACE FUNCTION public.get_user_chatbot_ids(_user_id uuid)
RETURNS SETOF uuid
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public
AS $$
  SELECT c.id FROM public.chatbots c
  JOIN public.businesses b ON c.business_id = b.id
  WHERE b.user_id = _user_id
$$;

CREATE OR REPLACE FUNCTION public.get_user_conversation_ids(_user_id uuid)
RETURNS SETOF uuid
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public
AS $$
  SELECT cv.id FROM public.conversations cv
  JOIN public.chatbots c ON cv.chatbot_id = c.id
  JOIN public.businesses b ON c.business_id = b.id
  WHERE b.user_id = _user_id
$$;

-- Enable RLS on all tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.businesses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.services ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.availability ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.chatbots ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quick_prompts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.training_sources ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.scraped_pages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.appointments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.call_logs ENABLE ROW LEVEL SECURITY;

-- Profiles
CREATE POLICY "Users can view own profile" ON public.profiles FOR SELECT USING (id = auth.uid());
CREATE POLICY "Users can update own profile" ON public.profiles FOR UPDATE USING (id = auth.uid());
CREATE POLICY "Users can insert own profile" ON public.profiles FOR INSERT WITH CHECK (id = auth.uid());

-- Businesses
CREATE POLICY "owner_all_businesses" ON public.businesses FOR ALL USING (user_id = auth.uid());

-- Services
CREATE POLICY "owner_all_services" ON public.services FOR ALL USING (
  business_id IN (SELECT public.get_user_business_ids(auth.uid()))
);

-- Availability
CREATE POLICY "owner_all_availability" ON public.availability FOR ALL USING (
  business_id IN (SELECT public.get_user_business_ids(auth.uid()))
);

-- Chatbots
CREATE POLICY "owner_all_chatbots" ON public.chatbots FOR ALL USING (
  business_id IN (SELECT public.get_user_business_ids(auth.uid()))
);
CREATE POLICY "widget_read_chatbot" ON public.chatbots FOR SELECT TO anon USING (true);

-- Quick Prompts
CREATE POLICY "owner_all_prompts" ON public.quick_prompts FOR ALL USING (
  chatbot_id IN (SELECT public.get_user_chatbot_ids(auth.uid()))
);
CREATE POLICY "widget_read_prompts" ON public.quick_prompts FOR SELECT TO anon USING (true);

-- Training Sources
CREATE POLICY "owner_all_sources" ON public.training_sources FOR ALL USING (
  chatbot_id IN (SELECT public.get_user_chatbot_ids(auth.uid()))
);

-- Scraped Pages
CREATE POLICY "owner_all_pages" ON public.scraped_pages FOR ALL USING (
  chatbot_id IN (SELECT public.get_user_chatbot_ids(auth.uid()))
);

-- Documents
CREATE POLICY "owner_all_documents" ON public.documents FOR ALL USING (
  chatbot_id IN (SELECT public.get_user_chatbot_ids(auth.uid()))
);

-- Appointments
CREATE POLICY "owner_all_appointments" ON public.appointments FOR ALL USING (
  business_id IN (SELECT public.get_user_business_ids(auth.uid()))
);
CREATE POLICY "widget_insert_appointment" ON public.appointments FOR INSERT TO anon WITH CHECK (true);

-- Conversations
CREATE POLICY "owner_all_conversations" ON public.conversations FOR ALL USING (
  chatbot_id IN (SELECT public.get_user_chatbot_ids(auth.uid()))
);
CREATE POLICY "widget_insert_conversation" ON public.conversations FOR INSERT TO anon WITH CHECK (true);

-- Messages
CREATE POLICY "owner_all_messages" ON public.messages FOR ALL USING (
  conversation_id IN (SELECT public.get_user_conversation_ids(auth.uid()))
);
CREATE POLICY "widget_all_messages" ON public.messages FOR ALL TO anon USING (true);

-- Call Logs
CREATE POLICY "owner_all_calls" ON public.call_logs FOR ALL USING (
  business_id IN (SELECT public.get_user_business_ids(auth.uid()))
);
CREATE POLICY "webhook_insert_calls" ON public.call_logs FOR INSERT TO anon WITH CHECK (true);
CREATE POLICY "webhook_update_calls" ON public.call_logs FOR UPDATE TO anon USING (true);

-- SQL Functions
CREATE OR REPLACE FUNCTION public.match_documents(
  query_embedding vector(1536),
  chatbot_id_param UUID,
  match_count INT DEFAULT 5,
  match_threshold FLOAT DEFAULT 0.5
)
RETURNS TABLE (id UUID, content TEXT, source_url TEXT, similarity FLOAT)
LANGUAGE plpgsql AS $$
BEGIN
  RETURN QUERY
  SELECT d.id, d.content, d.source_url,
    1 - (d.embedding <=> query_embedding) AS similarity
  FROM public.documents d
  WHERE d.chatbot_id = chatbot_id_param
    AND 1 - (d.embedding <=> query_embedding) > match_threshold
  ORDER BY d.embedding <=> query_embedding
  LIMIT match_count;
END;
$$;

CREATE OR REPLACE FUNCTION public.get_available_slots(
  business_id_param UUID,
  target_date DATE
)
RETURNS TABLE(slot_time TIME)
LANGUAGE plpgsql AS $$
DECLARE
  day_num INT;
  biz RECORD;
  avail RECORD;
  cur_time TIME;
  slot_interval INTERVAL;
  buf_interval INTERVAL;
BEGIN
  day_num := EXTRACT(DOW FROM target_date);
  SELECT * INTO biz FROM public.businesses WHERE id = business_id_param;
  SELECT * INTO avail FROM public.availability
    WHERE business_id = business_id_param
    AND day_of_week = day_num AND is_active = TRUE;
  IF NOT FOUND THEN RETURN; END IF;
  slot_interval := (biz.slot_duration || ' minutes')::INTERVAL;
  buf_interval  := (biz.buffer_time  || ' minutes')::INTERVAL;
  cur_time := avail.start_time;
  WHILE cur_time + slot_interval <= avail.end_time LOOP
    IF NOT EXISTS (
      SELECT 1 FROM public.appointments
      WHERE business_id = business_id_param
        AND appointment_date = target_date
        AND appointment_time = cur_time
        AND status NOT IN ('cancelled','no-show')
    ) THEN
      slot_time := cur_time;
      RETURN NEXT;
    END IF;
    cur_time := cur_time + slot_interval + buf_interval;
  END LOOP;
END;
$$;

CREATE OR REPLACE FUNCTION public.get_bookings_per_day(
  business_id_param UUID,
  from_date DATE,
  to_date DATE
)
RETURNS TABLE(booking_date DATE, count BIGINT)
LANGUAGE plpgsql AS $$
BEGIN
  RETURN QUERY
  SELECT appointment_date, COUNT(*)
  FROM public.appointments
  WHERE business_id = business_id_param
    AND appointment_date BETWEEN from_date AND to_date
    AND status != 'cancelled'
  GROUP BY appointment_date
  ORDER BY appointment_date;
END;
$$;
