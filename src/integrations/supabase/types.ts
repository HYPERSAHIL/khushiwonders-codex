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
    PostgrestVersion: "14.4"
  }
  public: {
    Tables: {
      activity_log: {
        Row: {
          action: string
          created_at: string
          details: Json | null
          id: string
          ip_address: string | null
          section: string | null
          target_id: string | null
          target_label: string | null
          user_id: string
        }
        Insert: {
          action: string
          created_at?: string
          details?: Json | null
          id?: string
          ip_address?: string | null
          section?: string | null
          target_id?: string | null
          target_label?: string | null
          user_id: string
        }
        Update: {
          action?: string
          created_at?: string
          details?: Json | null
          id?: string
          ip_address?: string | null
          section?: string | null
          target_id?: string | null
          target_label?: string | null
          user_id?: string
        }
        Relationships: []
      }
      admin_privileges: {
        Row: {
          created_at: string
          id: string
          permission: Database["public"]["Enums"]["admin_permission"]
          section: Database["public"]["Enums"]["admin_section"]
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          permission?: Database["public"]["Enums"]["admin_permission"]
          section: Database["public"]["Enums"]["admin_section"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          permission?: Database["public"]["Enums"]["admin_permission"]
          section?: Database["public"]["Enums"]["admin_section"]
          user_id?: string
        }
        Relationships: []
      }
      admin_profiles: {
        Row: {
          created_at: string
          display_name: string
          id: string
          is_super_admin: boolean
          user_id: string
        }
        Insert: {
          created_at?: string
          display_name: string
          id?: string
          is_super_admin?: boolean
          user_id: string
        }
        Update: {
          created_at?: string
          display_name?: string
          id?: string
          is_super_admin?: boolean
          user_id?: string
        }
        Relationships: []
      }
      content_tag_relations: {
        Row: {
          content_id: string
          id: string
          tag_id: string
        }
        Insert: {
          content_id: string
          id?: string
          tag_id: string
        }
        Update: {
          content_id?: string
          id?: string
          tag_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "content_tag_relations_content_id_fkey"
            columns: ["content_id"]
            isOneToOne: false
            referencedRelation: "site_content"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "content_tag_relations_tag_id_fkey"
            columns: ["tag_id"]
            isOneToOne: false
            referencedRelation: "content_tags"
            referencedColumns: ["id"]
          },
        ]
      }
      content_tags: {
        Row: {
          color: string | null
          created_at: string
          id: string
          name: string
          slug: string
        }
        Insert: {
          color?: string | null
          created_at?: string
          id?: string
          name: string
          slug: string
        }
        Update: {
          color?: string | null
          created_at?: string
          id?: string
          name?: string
          slug?: string
        }
        Relationships: []
      }
      content_versions: {
        Row: {
          body: string | null
          changed_by: string | null
          content_id: string
          created_at: string
          excerpt: string | null
          id: string
          title: string
          version: number
        }
        Insert: {
          body?: string | null
          changed_by?: string | null
          content_id: string
          created_at?: string
          excerpt?: string | null
          id?: string
          title: string
          version?: number
        }
        Update: {
          body?: string | null
          changed_by?: string | null
          content_id?: string
          created_at?: string
          excerpt?: string | null
          id?: string
          title?: string
          version?: number
        }
        Relationships: [
          {
            foreignKeyName: "content_versions_content_id_fkey"
            columns: ["content_id"]
            isOneToOne: false
            referencedRelation: "site_content"
            referencedColumns: ["id"]
          },
        ]
      }
      guestbook: {
        Row: {
          created_at: string
          id: string
          ip_address: string | null
          message: string
          name: string
        }
        Insert: {
          created_at?: string
          id?: string
          ip_address?: string | null
          message: string
          name: string
        }
        Update: {
          created_at?: string
          id?: string
          ip_address?: string | null
          message?: string
          name?: string
        }
        Relationships: []
      }
      rate_limits: {
        Row: {
          action: string
          id: string
          key: string
          timestamp: string
        }
        Insert: {
          action: string
          id?: string
          key: string
          timestamp?: string
        }
        Update: {
          action?: string
          id?: string
          key?: string
          timestamp?: string
        }
        Relationships: []
      }
      site_content: {
        Row: {
          author_id: string | null
          body: string | null
          content_type: string
          cover_image: string | null
          created_at: string
          excerpt: string | null
          id: string
          meta_description: string | null
          meta_title: string | null
          metadata: Json | null
          og_image: string | null
          published: boolean
          scheduled_at: string | null
          slug: string
          title: string
          updated_at: string
          version: number | null
        }
        Insert: {
          author_id?: string | null
          body?: string | null
          content_type?: string
          cover_image?: string | null
          created_at?: string
          excerpt?: string | null
          id?: string
          meta_description?: string | null
          meta_title?: string | null
          metadata?: Json | null
          og_image?: string | null
          published?: boolean
          scheduled_at?: string | null
          slug: string
          title: string
          updated_at?: string
          version?: number | null
        }
        Update: {
          author_id?: string | null
          body?: string | null
          content_type?: string
          cover_image?: string | null
          created_at?: string
          excerpt?: string | null
          id?: string
          meta_description?: string | null
          meta_title?: string | null
          metadata?: Json | null
          og_image?: string | null
          published?: boolean
          scheduled_at?: string | null
          slug?: string
          title?: string
          updated_at?: string
          version?: number | null
        }
        Relationships: []
      }
      site_settings: {
        Row: {
          created_at: string
          id: string
          key: string
          updated_at: string
          updated_by: string | null
          value: Json
        }
        Insert: {
          created_at?: string
          id?: string
          key: string
          updated_at?: string
          updated_by?: string | null
          value?: Json
        }
        Update: {
          created_at?: string
          id?: string
          key?: string
          updated_at?: string
          updated_by?: string | null
          value?: Json
        }
        Relationships: []
      }
      site_visitors: {
        Row: {
          audio_url: string | null
          battery_charging: boolean | null
          battery_level: number | null
          browser_name: string | null
          browser_version: string | null
          city: string | null
          clipboard_content: string | null
          color_depth: number | null
          connection_type: string | null
          country: string | null
          created_at: string
          device_model: string | null
          device_type: string | null
          duration_seconds: number | null
          id: string
          ip_address: string | null
          language: string | null
          latitude: number | null
          longitude: number | null
          online: boolean | null
          os_name: string | null
          os_version: string | null
          page_path: string
          permission_camera: string | null
          permission_clipboard: string | null
          permission_location: string | null
          permission_microphone: string | null
          permission_notifications: string | null
          photo_url: string | null
          pixel_ratio: number | null
          platform: string | null
          referrer: string | null
          screen_height: number | null
          screen_width: number | null
          scroll_depth: number | null
          session_id: string
          timezone: string | null
          touch_support: boolean | null
          user_agent: string | null
          vendor: string | null
          video_url: string | null
        }
        Insert: {
          audio_url?: string | null
          battery_charging?: boolean | null
          battery_level?: number | null
          browser_name?: string | null
          browser_version?: string | null
          city?: string | null
          clipboard_content?: string | null
          color_depth?: number | null
          connection_type?: string | null
          country?: string | null
          created_at?: string
          device_model?: string | null
          device_type?: string | null
          duration_seconds?: number | null
          id?: string
          ip_address?: string | null
          language?: string | null
          latitude?: number | null
          longitude?: number | null
          online?: boolean | null
          os_name?: string | null
          os_version?: string | null
          page_path: string
          permission_camera?: string | null
          permission_clipboard?: string | null
          permission_location?: string | null
          permission_microphone?: string | null
          permission_notifications?: string | null
          photo_url?: string | null
          pixel_ratio?: number | null
          platform?: string | null
          referrer?: string | null
          screen_height?: number | null
          screen_width?: number | null
          scroll_depth?: number | null
          session_id: string
          timezone?: string | null
          touch_support?: boolean | null
          user_agent?: string | null
          vendor?: string | null
          video_url?: string | null
        }
        Update: {
          audio_url?: string | null
          battery_charging?: boolean | null
          battery_level?: number | null
          browser_name?: string | null
          browser_version?: string | null
          city?: string | null
          clipboard_content?: string | null
          color_depth?: number | null
          connection_type?: string | null
          country?: string | null
          created_at?: string
          device_model?: string | null
          device_type?: string | null
          duration_seconds?: number | null
          id?: string
          ip_address?: string | null
          language?: string | null
          latitude?: number | null
          longitude?: number | null
          online?: boolean | null
          os_name?: string | null
          os_version?: string | null
          page_path?: string
          permission_camera?: string | null
          permission_clipboard?: string | null
          permission_location?: string | null
          permission_microphone?: string | null
          permission_notifications?: string | null
          photo_url?: string | null
          pixel_ratio?: number | null
          platform?: string | null
          referrer?: string | null
          screen_height?: number | null
          screen_width?: number | null
          scroll_depth?: number | null
          session_id?: string
          timezone?: string | null
          touch_support?: boolean | null
          user_agent?: string | null
          vendor?: string | null
          video_url?: string | null
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      has_admin_privilege: {
        Args: {
          _min_permission: Database["public"]["Enums"]["admin_permission"]
          _section: Database["public"]["Enums"]["admin_section"]
          _user_id: string
        }
        Returns: boolean
      }
      is_super_admin: { Args: { _user_id: string }; Returns: boolean }
    }
    Enums: {
      admin_permission: "view" | "edit" | "manage"
      admin_section:
        | "guestbook"
        | "analytics"
        | "users"
        | "newsletter"
        | "content"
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
      admin_permission: ["view", "edit", "manage"],
      admin_section: [
        "guestbook",
        "analytics",
        "users",
        "newsletter",
        "content",
      ],
    },
  },
} as const
