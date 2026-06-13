export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type AppointmentStatus = 'pendente' | 'confirmado' | 'cancelado' | 'concluido';
export type QuoteStatus = 'pendente' | 'respondido' | 'cancelado';
export type ProfileRole = 'cliente' | 'prestador';

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          full_name: string | null;
          email: string | null;
          phone: string | null;
          avatar_url: string | null;
          city: string | null;
          state: string | null;
          bio: string | null;
          role: ProfileRole;
          is_provider: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          full_name?: string | null;
          email?: string | null;
          phone?: string | null;
          avatar_url?: string | null;
          city?: string | null;
          state?: string | null;
          bio?: string | null;
          role?: ProfileRole;
          is_provider?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database['public']['Tables']['profiles']['Insert']>;
        Relationships: [];
      };
      provider_profiles: {
        Row: {
          id: string;
          user_id: string;
          business_name: string;
          category_main: string | null;
          description: string | null;
          location_text: string | null;
          latitude: number | null;
          longitude: number | null;
          min_price: number | null;
          max_price: number | null;
          average_rating: number;
          reviews_count: number;
          is_online: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          business_name: string;
          category_main?: string | null;
          description?: string | null;
          location_text?: string | null;
          latitude?: number | null;
          longitude?: number | null;
          min_price?: number | null;
          max_price?: number | null;
          average_rating?: number;
          reviews_count?: number;
          is_online?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database['public']['Tables']['provider_profiles']['Insert']>;
        Relationships: [];
      };
      categories: {
        Row: {
          id: string;
          slug: string;
          label: string;
          icon: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          slug: string;
          label: string;
          icon?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database['public']['Tables']['categories']['Insert']>;
        Relationships: [];
      };
      services: {
        Row: {
          id: string;
          provider_id: string;
          category_id: string | null;
          name: string;
          description: string | null;
          duration_minutes: number | null;
          price: number | null;
          price_label: string | null;
          is_active: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          provider_id: string;
          category_id?: string | null;
          name: string;
          description?: string | null;
          duration_minutes?: number | null;
          price?: number | null;
          price_label?: string | null;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database['public']['Tables']['services']['Insert']>;
        Relationships: [];
      };
      appointments: {
        Row: {
          id: string;
          client_id: string;
          provider_id: string;
          service_id: string | null;
          scheduled_at: string;
          duration_minutes: number | null;
          total_price: number | null;
          status: AppointmentStatus;
          notes: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          client_id: string;
          provider_id: string;
          service_id?: string | null;
          scheduled_at: string;
          duration_minutes?: number | null;
          total_price?: number | null;
          status?: AppointmentStatus;
          notes?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database['public']['Tables']['appointments']['Insert']>;
        Relationships: [];
      };
      messages: {
        Row: {
          id: string;
          conversation_key: string;
          sender_id: string;
          recipient_id: string;
          body: string;
          read_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          conversation_key: string;
          sender_id: string;
          recipient_id: string;
          body: string;
          read_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database['public']['Tables']['messages']['Insert']>;
        Relationships: [];
      };
      quote_requests: {
        Row: {
          id: string;
          client_id: string;
          provider_id: string;
          service_title: string;
          details: string | null;
          preferred_channel: string | null;
          estimated_budget: string | null;
          status: QuoteStatus;
          response_text: string | null;
          response_value: number | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          client_id: string;
          provider_id: string;
          service_title: string;
          details?: string | null;
          preferred_channel?: string | null;
          estimated_budget?: string | null;
          status?: QuoteStatus;
          response_text?: string | null;
          response_value?: number | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database['public']['Tables']['quote_requests']['Insert']>;
        Relationships: [];
      };
      reviews: {
        Row: {
          id: string;
          appointment_id: string | null;
          client_id: string;
          provider_id: string;
          rating: number;
          comment: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          appointment_id?: string | null;
          client_id: string;
          provider_id: string;
          rating: number;
          comment?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database['public']['Tables']['reviews']['Insert']>;
        Relationships: [];
      };
      notifications: {
        Row: {
          id: string;
          user_id: string;
          type: string;
          title: string;
          body: string | null;
          payload: Json | null;
          is_read: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          type: string;
          title: string;
          body?: string | null;
          payload?: Json | null;
          is_read?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database['public']['Tables']['notifications']['Insert']>;
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
}
