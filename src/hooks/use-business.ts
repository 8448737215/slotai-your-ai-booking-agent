import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";

interface Business {
  id: string;
  name: string;
  website_url: string | null;
  phone: string | null;
  address: string | null;
  industry: string | null;
  timezone: string | null;
  slot_duration: number | null;
  buffer_time: number | null;
}

interface Chatbot {
  id: string;
  name: string | null;
  status: string | null;
  system_prompt: string | null;
  welcome_message: string | null;
  primary_color: string | null;
  total_pages: number | null;
  total_chunks: number | null;
  trained_at: string | null;
  show_booking: boolean | null;
  generated_quick_prompts: any;
}

export function useBusiness() {
  const { user } = useAuth();
  const [business, setBusiness] = useState<Business | null>(null);
  const [chatbot, setChatbot] = useState<Chatbot | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;

    const fetchData = async () => {
      const { data: biz } = await supabase
        .from("businesses")
        .select("*")
        .eq("user_id", user.id)
        .single();

      if (biz) {
        setBusiness(biz);

        const { data: bot } = await supabase
          .from("chatbots")
          .select("*")
          .eq("business_id", biz.id)
          .single();

        if (bot) setChatbot(bot);
      }
      setLoading(false);
    };

    fetchData();
  }, [user]);

  const refetchChatbot = async () => {
    if (!business) return;
    const { data: bot } = await supabase
      .from("chatbots")
      .select("*")
      .eq("business_id", business.id)
      .single();
    if (bot) setChatbot(bot);
  };

  return { business, chatbot, loading, refetchChatbot };
}
