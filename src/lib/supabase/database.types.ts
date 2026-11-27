/**
 * Tipos generados desde el esquema de Supabase (supabase gen types / MCP generate_typescript_types).
 * Regenerar si cambian las migraciones en supabase/migrations.
 */
export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Database = {
  __InternalSupabase: {
    PostgrestVersion: '17.1';
  };
  public: {
    Tables: {
      admins: {
        Row: { created_at: string; user_id: string };
        Insert: { created_at?: string; user_id: string };
        Update: { created_at?: string; user_id?: string };
        Relationships: [];
      };
      experiences: {
        Row: {
          company: string;
          created_at: string;
          id: string;
          location: string;
          period: string;
          published: boolean;
          role: string;
          sort_order: number;
          updated_at: string;
        };
        Insert: {
          company: string;
          created_at?: string;
          id?: string;
          location?: string;
          period?: string;
          published?: boolean;
          role?: string;
          sort_order?: number;
          updated_at?: string;
        };
        Update: {
          company?: string;
          created_at?: string;
          id?: string;
          location?: string;
          period?: string;
          published?: boolean;
          role?: string;
          sort_order?: number;
          updated_at?: string;
        };
        Relationships: [];
      };
      home_content: {
        Row: {
          about: Json;
          capabilities: Json;
          code_stack: Json;
          contact: Json;
          contact_ctas: Json;
          experience_section: Json;
          id: number;
          stack_rows: Json;
          stack_section: Json;
          stats: Json;
          updated_at: string;
          work: Json;
        };
        Insert: {
          about?: Json;
          capabilities?: Json;
          code_stack?: Json;
          contact?: Json;
          contact_ctas?: Json;
          experience_section?: Json;
          id?: number;
          stack_rows?: Json;
          stack_section?: Json;
          stats?: Json;
          updated_at?: string;
          work?: Json;
        };
        Update: {
          about?: Json;
          capabilities?: Json;
          code_stack?: Json;
          contact?: Json;
          contact_ctas?: Json;
          experience_section?: Json;
          id?: number;
          stack_rows?: Json;
          stack_section?: Json;
          stats?: Json;
          updated_at?: string;
          work?: Json;
        };
        Relationships: [];
      };
      projects: {
        Row: {
          category: string;
          created_at: string;
          description: string | null;
          featured: boolean;
          highlights: string[];
          id: string;
          image: Json | null;
          link: Json | null;
          metrics: Json;
          period: string;
          published: boolean;
          slug: string;
          sort_order: number;
          summary: string;
          tags: string[];
          title: string;
          updated_at: string;
          visual: string;
        };
        Insert: {
          category?: string;
          created_at?: string;
          description?: string | null;
          featured?: boolean;
          highlights?: string[];
          id?: string;
          image?: Json | null;
          link?: Json | null;
          metrics?: Json;
          period?: string;
          published?: boolean;
          slug: string;
          sort_order?: number;
          summary?: string;
          tags?: string[];
          title: string;
          updated_at?: string;
          visual?: string;
        };
        Update: {
          category?: string;
          created_at?: string;
          description?: string | null;
          featured?: boolean;
          highlights?: string[];
          id?: string;
          image?: Json | null;
          link?: Json | null;
          metrics?: Json;
          period?: string;
          published?: boolean;
          slug?: string;
          sort_order?: number;
          summary?: string;
          tags?: string[];
          title?: string;
          updated_at?: string;
          visual?: string;
        };
        Relationships: [];
      };
      site_settings: {
        Row: {
          availability: string;
          email: string;
          first_name: string;
          focus: string[];
          id: number;
          last_name: string;
          location: string;
          monogram: string;
          nav: Json;
          portrait: Json | null;
          resume: Json | null;
          role: string;
          seo: Json;
          social: Json;
          spoken_languages: Json;
          tagline: string;
          timezone: string;
          updated_at: string;
        };
        Insert: {
          availability?: string;
          email?: string;
          first_name: string;
          focus?: string[];
          id?: number;
          last_name: string;
          location?: string;
          monogram?: string;
          nav?: Json;
          portrait?: Json | null;
          resume?: Json | null;
          role?: string;
          seo?: Json;
          social?: Json;
          spoken_languages?: Json;
          tagline?: string;
          timezone?: string;
          updated_at?: string;
        };
        Update: {
          availability?: string;
          email?: string;
          first_name?: string;
          focus?: string[];
          id?: number;
          last_name?: string;
          location?: string;
          monogram?: string;
          nav?: Json;
          portrait?: Json | null;
          resume?: Json | null;
          role?: string;
          seo?: Json;
          social?: Json;
          spoken_languages?: Json;
          tagline?: string;
          timezone?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
    };
    Views: { [_ in never]: never };
    Functions: { is_admin: { Args: never; Returns: boolean } };
    Enums: { [_ in never]: never };
    CompositeTypes: { [_ in never]: never };
  };
};

type PublicTables = Database['public']['Tables'];
export type TableName = keyof PublicTables;
export type Tables<T extends TableName> = PublicTables[T]['Row'];
export type TablesInsert<T extends TableName> = PublicTables[T]['Insert'];
export type TablesUpdate<T extends TableName> = PublicTables[T]['Update'];
