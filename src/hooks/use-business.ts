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
  whatsapp_number: string | null;
  whatsapp_connected: boolean | null;
  shopify_store_url: string | null;
  shopify_access_token: string | null;
  shopify_connected: boolean | null;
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
  bot_avatar_url: string | null;
  bot_character: string | null;
}

export function useBusiness() {
  const { user } = useAuth();
  const [business, setBusiness] = useState<Business | null>(null);
  const [chatbot, setChatbot] = useState<Chatbot | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;

    const fetchData = async () => {
      const { data: bizRows, error: bizError } = await supabase
        .from("businesses")
        .select("*")
        .eq("user_id", user.id)
        .order("onboarding_completed", { ascending: false })
        .order("updated_at", { ascending: false })
        .limit(1);

      const biz = bizRows?.[0] ?? null;

      if (bizError) {
        console.error("Failed to fetch business:", bizError.message);
      }

      if (biz) {
        setBusiness(biz);

        const { data: botRows, error: botError } = await supabase
          .from("chatbots")
          .select("*")
          .eq("business_id", biz.id)
          .order("trained_at", { ascending: false, nullsFirst: false })
          .order("created_at", { ascending: false })
          .limit(1);

        if (botError) {
          console.error("Failed to fetch chatbot:", botError.message);
        }

        const bot = botRows?.[0] ?? null;
        if (bot) setChatbot(bot);
      }
      setLoading(false);
    };

    fetchData();
  }, [user]);

  const refetchChatbot = async () => {
    if (!business) return;
    const { data: botRows, error } = await supabase
      .from("chatbots")
      .select("*")
      .eq("business_id", business.id)
      .order("trained_at", { ascending: false, nullsFirst: false })
      .order("created_at", { ascending: false })
      .limit(1);

    if (error) {
      console.error("Failed to refetch chatbot:", error.message);
      return;
    }

    const bot = botRows?.[0] ?? null;
    if (bot) setChatbot(bot);
  };

  return { business, chatbot, loading, refetchChatbot };
}
