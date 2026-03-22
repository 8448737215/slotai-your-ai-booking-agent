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
  const [businesses, setBusinesses] = useState<Business[]>([]);
  const [activeBusinessId, setActiveBusinessId] = useState<string | null>(localStorage.getItem("slotai_active_business_id"));
  const [chatbots, setChatbots] = useState<Chatbot[]>([]);
  const [activeChatbotId, setActiveChatbotId] = useState<string | null>(localStorage.getItem("slotai_active_chatbot_id"));
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;

    const fetchData = async () => {
      const { data: bizRows, error: bizError } = await supabase
        .from("businesses")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: true });

      if (bizError) {
        console.error("Failed to fetch businesses:", bizError.message);
      }

      if (bizRows && bizRows.length > 0) {
        setBusinesses(bizRows);
        
        let currentBizId = activeBusinessId;
        if (!currentBizId || !bizRows.find(b => b.id === currentBizId)) {
          currentBizId = bizRows[0].id;
          setActiveBusinessId(currentBizId);
          localStorage.setItem("slotai_active_business_id", currentBizId);
        }

        const { data: botRows, error: botError } = await supabase
          .from("chatbots")
          .select("*")
          .eq("business_id", currentBizId)
          .order("created_at", { ascending: true });

        if (botError) {
          console.error("Failed to fetch chatbots:", botError.message);
        } else if (botRows && botRows.length > 0) {
          setChatbots(botRows);
          
          let currentBotId = activeChatbotId;
          const exists = botRows.find(b => b.id === currentBotId);
          if (!currentBotId || !exists) {
            currentBotId = botRows[0].id;
            setActiveChatbotId(currentBotId);
            localStorage.setItem("slotai_active_chatbot_id", currentBotId);
          }
        } else {
          setChatbots([]);
        }
      }
      setLoading(false);
    };

    fetchData();
  }, [user, activeBusinessId]);

  const refetchChatbot = async () => {
    const currentBizId = activeBusinessId || businesses[0]?.id;
    if (!currentBizId) return;
    
    const { data: botRows, error } = await supabase
      .from("chatbots")
      .select("*")
      .eq("business_id", currentBizId)
      .order("created_at", { ascending: true });

    if (error) {
      console.error("Failed to refetch chatbots:", error.message);
      return;
    }

    if (botRows && botRows.length > 0) {
      setChatbots(botRows);
      const exists = botRows.find(b => b.id === activeChatbotId);
      if (!exists) {
        setActiveChatbotId(botRows[0].id);
        localStorage.setItem("slotai_active_chatbot_id", botRows[0].id);
      }
    }
  };

  const switchBusiness = (id: string) => {
    setActiveBusinessId(id);
    localStorage.setItem("slotai_active_business_id", id);
    setLoading(true); // show loader when switching
  };

  const switchChatbot = (id: string) => {
    setActiveChatbotId(id);
    localStorage.setItem("slotai_active_chatbot_id", id);
  };

  const activeBusiness = businesses.find(b => b.id === activeBusinessId) || businesses[0] || null;
  const activeChatbot = chatbots.find(c => c.id === activeChatbotId) || chatbots[0] || null;

  return { 
    business: activeBusiness, 
    businesses,
    switchBusiness,
    activeBusinessId,
    chatbot: activeChatbot, 
    chatbots, 
    activeChatbotId, 
    switchChatbot, 
    loading, 
    refetchChatbot 
  };
}
