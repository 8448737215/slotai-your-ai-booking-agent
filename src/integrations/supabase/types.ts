export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.1"
  }
  public: {
    Tables: {
      appointments: {
        Row: {
          appointment_date: string
          appointment_time: string
          business_id: string
          chatbot_id: string | null
          created_at: string | null
          customer_email: string | null
          customer_name: string
          customer_phone: string | null
          duration_minutes: number | null
          id: string
          notes: string | null
          reminder_response: string | null
          reminder_sent: boolean | null
          service_id: string | null
          service_name: string | null
          session_id: string | null
          source: string | null
          status: string | null
        }
        Insert: {
          appointment_date: string
          appointment_time: string
          business_id: string
          chatbot_id?: string | null
          created_at?: string | null
          customer_email?: string | null
          customer_name: string
          customer_phone?: string | null
          duration_minutes?: number | null
          id?: string
          notes?: string | null
          reminder_response?: string | null
          reminder_sent?: boolean | null
          service_id?: string | null
          service_name?: string | null
          session_id?: string | null
          source?: string | null
          status?: string | null
        }
        Update: {
          appointment_date?: string
          appointment_time?: string
          business_id?: string
          chatbot_id?: string | null
          created_at?: string | null
          customer_email?: string | null
          customer_name?: string
          customer_phone?: string | null
          duration_minutes?: number | null
          id?: string
          notes?: string | null
          reminder_response?: string | null
          reminder_sent?: boolean | null
          service_id?: string | null
          service_name?: string | null
          session_id?: string | null
          source?: string | null
          status?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "appointments_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "appointments_chatbot_id_fkey"
            columns: ["chatbot_id"]
            isOneToOne: false
            referencedRelation: "chatbots"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "appointments_service_id_fkey"
            columns: ["service_id"]
            isOneToOne: false
            referencedRelation: "services"
            referencedColumns: ["id"]
          },
        ]
      }
      availability: {
        Row: {
          business_id: string
          day_of_week: number
          end_time: string
          id: string
          is_active: boolean | null
          start_time: string
        }
        Insert: {
          business_id: string
          day_of_week: number
          end_time?: string
          id?: string
          is_active?: boolean | null
          start_time?: string
        }
        Update: {
          business_id?: string
          day_of_week?: number
          end_time?: string
          id?: string
          is_active?: boolean | null
          start_time?: string
        }
        Relationships: [
          {
            foreignKeyName: "availability_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
        ]
      }
      blocked_slots: {
        Row: {
          business_id: string
          created_at: string | null
          id: string
          reason: string | null
          slot_date: string
          slot_time: string
        }
        Insert: {
          business_id: string
          created_at?: string | null
          id?: string
          reason?: string | null
          slot_date: string
          slot_time: string
        }
        Update: {
          business_id?: string
          created_at?: string | null
          id?: string
          reason?: string | null
          slot_date?: string
          slot_time?: string
        }
        Relationships: [
          {
            foreignKeyName: "blocked_slots_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
        ]
      }
      businesses: {
        Row: {
          address: string | null
          buffer_time: number | null
          created_at: string | null
          id: string
          industry: string | null
          name: string
          notification_email: string | null
          omnidim_agent_id: string | null
          omnidim_phone_number: string | null
          onboarding_completed: boolean | null
          onboarding_step: number | null
          outbound_reminder: boolean | null
          phone: string | null
          reminder_timing: string | null
          shopify_access_token: string | null
          shopify_connected: boolean | null
          shopify_store_url: string | null
          slot_duration: number | null
          timezone: string | null
          updated_at: string | null
          user_id: string
          voice_enabled: boolean | null
          voice_language: string[] | null
          website_url: string | null
          whatsapp_connected: boolean | null
          whatsapp_number: string | null
        }
        Insert: {
          address?: string | null
          buffer_time?: number | null
          created_at?: string | null
          id?: string
          industry?: string | null
          name: string
          notification_email?: string | null
          omnidim_agent_id?: string | null
          omnidim_phone_number?: string | null
          onboarding_completed?: boolean | null
          onboarding_step?: number | null
          outbound_reminder?: boolean | null
          phone?: string | null
          reminder_timing?: string | null
          shopify_access_token?: string | null
          shopify_connected?: boolean | null
          shopify_store_url?: string | null
          slot_duration?: number | null
          timezone?: string | null
          updated_at?: string | null
          user_id: string
          voice_enabled?: boolean | null
          voice_language?: string[] | null
          website_url?: string | null
          whatsapp_connected?: boolean | null
          whatsapp_number?: string | null
        }
        Update: {
          address?: string | null
          buffer_time?: number | null
          created_at?: string | null
          id?: string
          industry?: string | null
          name?: string
          notification_email?: string | null
          omnidim_agent_id?: string | null
          omnidim_phone_number?: string | null
          onboarding_completed?: boolean | null
          onboarding_step?: number | null
          outbound_reminder?: boolean | null
          phone?: string | null
          reminder_timing?: string | null
          shopify_access_token?: string | null
          shopify_connected?: boolean | null
          shopify_store_url?: string | null
          slot_duration?: number | null
          timezone?: string | null
          updated_at?: string | null
          user_id?: string
          voice_enabled?: boolean | null
          voice_language?: string[] | null
          website_url?: string | null
          whatsapp_connected?: boolean | null
          whatsapp_number?: string | null
        }
        Relationships: []
      }
      call_logs: {
        Row: {
          appointment_id: string | null
          business_id: string
          caller_number: string | null
          created_at: string | null
          direction: string
          duration_seconds: number | null
          extracted_data: Json | null
          id: string
          omnidim_call_id: string | null
          outcome: string | null
          recording_url: string | null
          status: string | null
          summary: string | null
          transcript: string | null
        }
        Insert: {
          appointment_id?: string | null
          business_id: string
          caller_number?: string | null
          created_at?: string | null
          direction: string
          duration_seconds?: number | null
          extracted_data?: Json | null
          id?: string
          omnidim_call_id?: string | null
          outcome?: string | null
          recording_url?: string | null
          status?: string | null
          summary?: string | null
          transcript?: string | null
        }
        Update: {
          appointment_id?: string | null
          business_id?: string
          caller_number?: string | null
          created_at?: string | null
          direction?: string
          duration_seconds?: number | null
          extracted_data?: Json | null
          id?: string
          omnidim_call_id?: string | null
          outcome?: string | null
          recording_url?: string | null
          status?: string | null
          summary?: string | null
          transcript?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "call_logs_appointment_id_fkey"
            columns: ["appointment_id"]
            isOneToOne: false
            referencedRelation: "appointments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "call_logs_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
        ]
      }
      chatbots: {
        Row: {
          bot_avatar_url: string | null
          bot_character: string | null
          business_id: string
          created_at: string | null
          generated_quick_prompts: Json | null
          id: string
          name: string | null
          primary_color: string | null
          show_booking: boolean | null
          status: string | null
          system_prompt: string | null
          total_chunks: number | null
          total_pages: number | null
          trained_at: string | null
          voice_prompt: Json | null
          website_analysis: Json | null
          welcome_message: string | null
          widget_position: string | null
        }
        Insert: {
          bot_avatar_url?: string | null
          bot_character?: string | null
          business_id: string
          created_at?: string | null
          generated_quick_prompts?: Json | null
          id?: string
          name?: string | null
          primary_color?: string | null
          show_booking?: boolean | null
          status?: string | null
          system_prompt?: string | null
          total_chunks?: number | null
          total_pages?: number | null
          trained_at?: string | null
          voice_prompt?: Json | null
          website_analysis?: Json | null
          welcome_message?: string | null
          widget_position?: string | null
        }
        Update: {
          bot_avatar_url?: string | null
          bot_character?: string | null
          business_id?: string
          created_at?: string | null
          generated_quick_prompts?: Json | null
          id?: string
          name?: string | null
          primary_color?: string | null
          show_booking?: boolean | null
          status?: string | null
          system_prompt?: string | null
          total_chunks?: number | null
          total_pages?: number | null
          trained_at?: string | null
          voice_prompt?: Json | null
          website_analysis?: Json | null
          welcome_message?: string | null
          widget_position?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "chatbots_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
        ]
      }
      conversations: {
        Row: {
          appointment_id: string | null
          chatbot_id: string
          conversation_type: string | null
          created_at: string | null
          customer_email: string | null
          customer_name: string | null
          customer_phone: string | null
          duration_seconds: number | null
          id: string
          session_id: string
          source_url: string | null
          status: string | null
          updated_at: string | null
        }
        Insert: {
          appointment_id?: string | null
          chatbot_id: string
          conversation_type?: string | null
          created_at?: string | null
          customer_email?: string | null
          customer_name?: string | null
          customer_phone?: string | null
          duration_seconds?: number | null
          id?: string
          session_id: string
          source_url?: string | null
          status?: string | null
          updated_at?: string | null
        }
        Update: {
          appointment_id?: string | null
          chatbot_id?: string
          conversation_type?: string | null
          created_at?: string | null
          customer_email?: string | null
          customer_name?: string | null
          customer_phone?: string | null
          duration_seconds?: number | null
          id?: string
          session_id?: string
          source_url?: string | null
          status?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "conversations_appointment_id_fkey"
            columns: ["appointment_id"]
            isOneToOne: false
            referencedRelation: "appointments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "conversations_chatbot_id_fkey"
            columns: ["chatbot_id"]
            isOneToOne: false
            referencedRelation: "chatbots"
            referencedColumns: ["id"]
          },
        ]
      }
      documents: {
        Row: {
          chatbot_id: string
          chunk_index: number | null
          content: string
          created_at: string | null
          embedding: string | null
          id: string
          metadata: Json | null
          source_url: string | null
          token_count: number | null
        }
        Insert: {
          chatbot_id: string
          chunk_index?: number | null
          content: string
          created_at?: string | null
          embedding?: string | null
          id?: string
          metadata?: Json | null
          source_url?: string | null
          token_count?: number | null
        }
        Update: {
          chatbot_id?: string
          chunk_index?: number | null
          content?: string
          created_at?: string | null
          embedding?: string | null
          id?: string
          metadata?: Json | null
          source_url?: string | null
          token_count?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "documents_chatbot_id_fkey"
            columns: ["chatbot_id"]
            isOneToOne: false
            referencedRelation: "chatbots"
            referencedColumns: ["id"]
          },
        ]
      }
      messages: {
        Row: {
          content: string
          conversation_id: string
          created_at: string | null
          id: string
          message_type: string | null
          role: string
        }
        Insert: {
          content: string
          conversation_id: string
          created_at?: string | null
          id?: string
          message_type?: string | null
          role: string
        }
        Update: {
          content?: string
          conversation_id?: string
          created_at?: string | null
          id?: string
          message_type?: string | null
          role?: string
        }
        Relationships: [
          {
            foreignKeyName: "messages_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "conversations"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string | null
          full_name: string | null
          id: string
          updated_at: string | null
        }
        Insert: {
          avatar_url?: string | null
          created_at?: string | null
          full_name?: string | null
          id: string
          updated_at?: string | null
        }
        Update: {
          avatar_url?: string | null
          created_at?: string | null
          full_name?: string | null
          id?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      quick_prompts: {
        Row: {
          chatbot_id: string
          display_order: number | null
          id: string
          label: string
          message: string
        }
        Insert: {
          chatbot_id: string
          display_order?: number | null
          id?: string
          label: string
          message: string
        }
        Update: {
          chatbot_id?: string
          display_order?: number | null
          id?: string
          label?: string
          message?: string
        }
        Relationships: [
          {
            foreignKeyName: "quick_prompts_chatbot_id_fkey"
            columns: ["chatbot_id"]
            isOneToOne: false
            referencedRelation: "chatbots"
            referencedColumns: ["id"]
          },
        ]
      }
      scraped_pages: {
        Row: {
          chatbot_id: string
          content: string
          id: string
          scraped_at: string | null
          source_id: string | null
          title: string | null
          url: string
          word_count: number | null
        }
        Insert: {
          chatbot_id: string
          content: string
          id?: string
          scraped_at?: string | null
          source_id?: string | null
          title?: string | null
          url: string
          word_count?: number | null
        }
        Update: {
          chatbot_id?: string
          content?: string
          id?: string
          scraped_at?: string | null
          source_id?: string | null
          title?: string | null
          url?: string
          word_count?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "scraped_pages_chatbot_id_fkey"
            columns: ["chatbot_id"]
            isOneToOne: false
            referencedRelation: "chatbots"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "scraped_pages_source_id_fkey"
            columns: ["source_id"]
            isOneToOne: false
            referencedRelation: "training_sources"
            referencedColumns: ["id"]
          },
        ]
      }
      scraping_progress: {
        Row: {
          chatbot_id: string | null
          current_title: string | null
          current_url: string | null
          id: string
          pages_found: number | null
          pages_scraped: number | null
          status: string | null
          updated_at: string | null
        }
        Insert: {
          chatbot_id?: string | null
          current_title?: string | null
          current_url?: string | null
          id?: string
          pages_found?: number | null
          pages_scraped?: number | null
          status?: string | null
          updated_at?: string | null
        }
        Update: {
          chatbot_id?: string | null
          current_title?: string | null
          current_url?: string | null
          id?: string
          pages_found?: number | null
          pages_scraped?: number | null
          status?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "scraping_progress_chatbot_id_fkey"
            columns: ["chatbot_id"]
            isOneToOne: true
            referencedRelation: "chatbots"
            referencedColumns: ["id"]
          },
        ]
      }
      services: {
        Row: {
          business_id: string
          created_at: string | null
          description: string | null
          duration_minutes: number
          id: string
          is_active: boolean | null
          name: string
          price: number | null
        }
        Insert: {
          business_id: string
          created_at?: string | null
          description?: string | null
          duration_minutes?: number
          id?: string
          is_active?: boolean | null
          name: string
          price?: number | null
        }
        Update: {
          business_id?: string
          created_at?: string | null
          description?: string | null
          duration_minutes?: number
          id?: string
          is_active?: boolean | null
          name?: string
          price?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "services_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
        ]
      }
      subscriptions: {
        Row: {
          created_at: string | null
          current_period_end: string | null
          current_period_start: string | null
          daily_message_limit: number
          id: string
          max_agents: number
          monthly_message_limit: number
          plan: Database["public"]["Enums"]["plan_type"]
          status: string
          trial_ends_at: string | null
          trial_started_at: string | null
          updated_at: string | null
          user_id: string
          voice_hours_limit: number
        }
        Insert: {
          created_at?: string | null
          current_period_end?: string | null
          current_period_start?: string | null
          daily_message_limit?: number
          id?: string
          max_agents?: number
          monthly_message_limit?: number
          plan?: Database["public"]["Enums"]["plan_type"]
          status?: string
          trial_ends_at?: string | null
          trial_started_at?: string | null
          updated_at?: string | null
          user_id: string
          voice_hours_limit?: number
        }
        Update: {
          created_at?: string | null
          current_period_end?: string | null
          current_period_start?: string | null
          daily_message_limit?: number
          id?: string
          max_agents?: number
          monthly_message_limit?: number
          plan?: Database["public"]["Enums"]["plan_type"]
          status?: string
          trial_ends_at?: string | null
          trial_started_at?: string | null
          updated_at?: string | null
          user_id?: string
          voice_hours_limit?: number
        }
        Relationships: []
      }
      training_sources: {
        Row: {
          chatbot_id: string
          created_at: string | null
          error_message: string | null
          file_name: string | null
          file_url: string | null
          id: string
          pages_count: number | null
          raw_text: string | null
          source_url: string | null
          status: string | null
          type: string
        }
        Insert: {
          chatbot_id: string
          created_at?: string | null
          error_message?: string | null
          file_name?: string | null
          file_url?: string | null
          id?: string
          pages_count?: number | null
          raw_text?: string | null
          source_url?: string | null
          status?: string | null
          type: string
        }
        Update: {
          chatbot_id?: string
          created_at?: string | null
          error_message?: string | null
          file_name?: string | null
          file_url?: string | null
          id?: string
          pages_count?: number | null
          raw_text?: string | null
          source_url?: string | null
          status?: string | null
          type?: string
        }
        Relationships: [
          {
            foreignKeyName: "training_sources_chatbot_id_fkey"
            columns: ["chatbot_id"]
            isOneToOne: false
            referencedRelation: "chatbots"
            referencedColumns: ["id"]
          },
        ]
      }
      usage: {
        Row: {
          business_id: string
          daily_messages: Json
          id: string
          messages_used: number
          month: string
          updated_at: string | null
          voice_minutes_used: number
        }
        Insert: {
          business_id: string
          daily_messages?: Json
          id?: string
          messages_used?: number
          month?: string
          updated_at?: string | null
          voice_minutes_used?: number
        }
        Update: {
          business_id?: string
          daily_messages?: Json
          id?: string
          messages_used?: number
          month?: string
          updated_at?: string | null
          voice_minutes_used?: number
        }
        Relationships: [
          {
            foreignKeyName: "usage_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      get_available_slots: {
        Args: { business_id_param: string; target_date: string }
        Returns: {
          slot_time: string
        }[]
      }
      get_bookings_per_day: {
        Args: { business_id_param: string; from_date: string; to_date: string }
        Returns: {
          booking_date: string
          count: number
        }[]
      }
      get_user_business_ids: { Args: { _user_id: string }; Returns: string[] }
      get_user_chatbot_ids: { Args: { _user_id: string }; Returns: string[] }
      get_user_conversation_ids: {
        Args: { _user_id: string }
        Returns: string[]
      }
      hybrid_match_documents: {
        Args: {
          chatbot_id_param: string
          match_count?: number
          match_threshold?: number
          query_embedding: string
          query_text: string
        }
        Returns: {
          content: string
          id: string
          metadata: Json
          similarity: number
          source_url: string
        }[]
      }
      match_documents: {
        Args: {
          chatbot_id_param: string
          match_count?: number
          match_threshold?: number
          query_embedding: string
        }
        Returns: {
          content: string
          id: string
          similarity: number
          source_url: string
        }[]
      }
    }
    Enums: {
      plan_type: "free" | "starter" | "growth" | "scale"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      plan_type: ["free", "starter", "growth", "scale"],
    },
  },
} as const
