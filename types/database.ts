export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  graphql_public: {
    Tables: {
      [_ in never]: never;
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      graphql: {
        Args: {
          extensions?: Json;
          operationName?: string;
          query?: string;
          variables?: Json;
        };
        Returns: Json;
      };
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
  public: {
    Tables: {
      courses: {
        Row: {
          created_at: string;
          id: string;
          instructor_id: string | null;
          learning_outcomes: string[];
          level: Database["public"]["Enums"]["course_level"] | null;
          product_id: string;
          short_description: string | null;
          trailer_playback_id: string | null;
          trailer_youtube_id: string | null;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          id?: string;
          instructor_id?: string | null;
          learning_outcomes?: string[];
          level?: Database["public"]["Enums"]["course_level"] | null;
          product_id: string;
          short_description?: string | null;
          trailer_playback_id?: string | null;
          trailer_youtube_id?: string | null;
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          id?: string;
          instructor_id?: string | null;
          learning_outcomes?: string[];
          level?: Database["public"]["Enums"]["course_level"] | null;
          product_id?: string;
          short_description?: string | null;
          trailer_playback_id?: string | null;
          trailer_youtube_id?: string | null;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "courses_instructor_id_fkey";
            columns: ["instructor_id"];
            isOneToOne: false;
            referencedRelation: "instructors";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "courses_product_id_fkey";
            columns: ["product_id"];
            isOneToOne: true;
            referencedRelation: "products";
            referencedColumns: ["id"];
          },
        ];
      };
      entitlements: {
        Row: {
          created_at: string;
          ends_at: string | null;
          granted_by: string | null;
          id: string;
          note: string | null;
          order_id: string | null;
          product_id: string;
          revoked_at: string | null;
          source: Database["public"]["Enums"]["entitlement_source"];
          starts_at: string;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          ends_at?: string | null;
          granted_by?: string | null;
          id?: string;
          note?: string | null;
          order_id?: string | null;
          product_id: string;
          revoked_at?: string | null;
          source: Database["public"]["Enums"]["entitlement_source"];
          starts_at?: string;
          user_id: string;
        };
        Update: {
          created_at?: string;
          ends_at?: string | null;
          granted_by?: string | null;
          id?: string;
          note?: string | null;
          order_id?: string | null;
          product_id?: string;
          revoked_at?: string | null;
          source?: Database["public"]["Enums"]["entitlement_source"];
          starts_at?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "entitlements_granted_by_fkey";
            columns: ["granted_by"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "entitlements_order_id_fkey";
            columns: ["order_id"];
            isOneToOne: false;
            referencedRelation: "orders";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "entitlements_product_id_fkey";
            columns: ["product_id"];
            isOneToOne: false;
            referencedRelation: "products";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "entitlements_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      instructors: {
        Row: {
          avatar_url: string | null;
          bio: string | null;
          created_at: string;
          description: string | null;
          id: string;
          name: string;
        };
        ComputedFields: never;
        Insert: {
          avatar_url?: string | null;
          bio?: string | null;
          created_at?: string;
          description?: string | null;
          id?: string;
          name: string;
        };
        Update: {
          avatar_url?: string | null;
          bio?: string | null;
          created_at?: string;
          description?: string | null;
          id?: string;
          name?: string;
        };
        Relationships: [];
      };
      lesson_progress: {
        Row: {
          completed_at: string | null;
          lesson_id: string;
          max_watched_s: number;
          position_s: number;
          updated_at: string;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          completed_at?: string | null;
          lesson_id: string;
          max_watched_s?: number;
          position_s?: number;
          updated_at?: string;
          user_id: string;
        };
        Update: {
          completed_at?: string | null;
          lesson_id?: string;
          max_watched_s?: number;
          position_s?: number;
          updated_at?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "lesson_progress_lesson_id_fkey";
            columns: ["lesson_id"];
            isOneToOne: false;
            referencedRelation: "course_outline";
            referencedColumns: ["lesson_id"];
          },
          {
            foreignKeyName: "lesson_progress_lesson_id_fkey";
            columns: ["lesson_id"];
            isOneToOne: false;
            referencedRelation: "lessons";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "lesson_progress_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      lessons: {
        Row: {
          content: string | null;
          course_id: string;
          created_at: string;
          description: string | null;
          duration_s: number | null;
          id: string;
          is_preview: boolean;
          module_id: string;
          mux_asset_id: string | null;
          mux_playback_id: string | null;
          mux_upload_id: string | null;
          position: number;
          status: Database["public"]["Enums"]["content_status"];
          title: string;
          updated_at: string;
          video_status: Database["public"]["Enums"]["video_status"];
        };
        ComputedFields: never;
        Insert: {
          content?: string | null;
          course_id: string;
          created_at?: string;
          description?: string | null;
          duration_s?: number | null;
          id?: string;
          is_preview?: boolean;
          module_id: string;
          mux_asset_id?: string | null;
          mux_playback_id?: string | null;
          mux_upload_id?: string | null;
          position: number;
          status?: Database["public"]["Enums"]["content_status"];
          title: string;
          updated_at?: string;
          video_status?: Database["public"]["Enums"]["video_status"];
        };
        Update: {
          content?: string | null;
          course_id?: string;
          created_at?: string;
          description?: string | null;
          duration_s?: number | null;
          id?: string;
          is_preview?: boolean;
          module_id?: string;
          mux_asset_id?: string | null;
          mux_playback_id?: string | null;
          mux_upload_id?: string | null;
          position?: number;
          status?: Database["public"]["Enums"]["content_status"];
          title?: string;
          updated_at?: string;
          video_status?: Database["public"]["Enums"]["video_status"];
        };
        Relationships: [
          {
            foreignKeyName: "lessons_course_id_fkey";
            columns: ["course_id"];
            isOneToOne: false;
            referencedRelation: "course_progress";
            referencedColumns: ["course_id"];
          },
          {
            foreignKeyName: "lessons_course_id_fkey";
            columns: ["course_id"];
            isOneToOne: false;
            referencedRelation: "courses";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "lessons_module_id_fkey";
            columns: ["module_id"];
            isOneToOne: false;
            referencedRelation: "course_outline";
            referencedColumns: ["module_id"];
          },
          {
            foreignKeyName: "lessons_module_id_fkey";
            columns: ["module_id"];
            isOneToOne: false;
            referencedRelation: "modules";
            referencedColumns: ["id"];
          },
        ];
      };
      modules: {
        Row: {
          course_id: string;
          created_at: string;
          description: string | null;
          id: string;
          position: number;
          title: string;
        };
        ComputedFields: never;
        Insert: {
          course_id: string;
          created_at?: string;
          description?: string | null;
          id?: string;
          position: number;
          title: string;
        };
        Update: {
          course_id?: string;
          created_at?: string;
          description?: string | null;
          id?: string;
          position?: number;
          title?: string;
        };
        Relationships: [
          {
            foreignKeyName: "modules_course_id_fkey";
            columns: ["course_id"];
            isOneToOne: false;
            referencedRelation: "course_progress";
            referencedColumns: ["course_id"];
          },
          {
            foreignKeyName: "modules_course_id_fkey";
            columns: ["course_id"];
            isOneToOne: false;
            referencedRelation: "courses";
            referencedColumns: ["id"];
          },
        ];
      };
      orders: {
        Row: {
          amount_cents: number;
          created_at: string;
          currency: string;
          customer_email: string;
          id: string;
          paid_at: string | null;
          price_id: string;
          product_id: string;
          provider: string;
          provider_payment_id: string | null;
          provider_ref: string;
          receipt_url: string | null;
          refunded_at: string | null;
          refunded_cents: number;
          status: Database["public"]["Enums"]["order_status"];
          user_id: string | null;
        };
        ComputedFields: never;
        Insert: {
          amount_cents: number;
          created_at?: string;
          currency: string;
          customer_email: string;
          id?: string;
          paid_at?: string | null;
          price_id: string;
          product_id: string;
          provider?: string;
          provider_payment_id?: string | null;
          provider_ref: string;
          receipt_url?: string | null;
          refunded_at?: string | null;
          refunded_cents?: number;
          status?: Database["public"]["Enums"]["order_status"];
          user_id?: string | null;
        };
        Update: {
          amount_cents?: number;
          created_at?: string;
          currency?: string;
          customer_email?: string;
          id?: string;
          paid_at?: string | null;
          price_id?: string;
          product_id?: string;
          provider?: string;
          provider_payment_id?: string | null;
          provider_ref?: string;
          receipt_url?: string | null;
          refunded_at?: string | null;
          refunded_cents?: number;
          status?: Database["public"]["Enums"]["order_status"];
          user_id?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "orders_price_id_fkey";
            columns: ["price_id"];
            isOneToOne: false;
            referencedRelation: "prices";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "orders_product_id_fkey";
            columns: ["product_id"];
            isOneToOne: false;
            referencedRelation: "products";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "orders_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      prices: {
        Row: {
          amount_cents: number;
          billing_interval: string | null;
          created_at: string;
          currency: string;
          id: string;
          is_active: boolean;
          product_id: string;
          stripe_price_id: string | null;
          type: Database["public"]["Enums"]["price_type"];
        };
        ComputedFields: never;
        Insert: {
          amount_cents: number;
          billing_interval?: string | null;
          created_at?: string;
          currency: string;
          id?: string;
          is_active?: boolean;
          product_id: string;
          stripe_price_id?: string | null;
          type?: Database["public"]["Enums"]["price_type"];
        };
        Update: {
          amount_cents?: number;
          billing_interval?: string | null;
          created_at?: string;
          currency?: string;
          id?: string;
          is_active?: boolean;
          product_id?: string;
          stripe_price_id?: string | null;
          type?: Database["public"]["Enums"]["price_type"];
        };
        Relationships: [
          {
            foreignKeyName: "prices_product_id_fkey";
            columns: ["product_id"];
            isOneToOne: false;
            referencedRelation: "products";
            referencedColumns: ["id"];
          },
        ];
      };
      products: {
        Row: {
          cover_url: string | null;
          created_at: string;
          description: string | null;
          id: string;
          is_featured: boolean;
          kind: Database["public"]["Enums"]["product_kind"];
          slug: string;
          status: Database["public"]["Enums"]["content_status"];
          stripe_product_id: string | null;
          title: string;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          cover_url?: string | null;
          created_at?: string;
          description?: string | null;
          id?: string;
          is_featured?: boolean;
          kind?: Database["public"]["Enums"]["product_kind"];
          slug: string;
          status?: Database["public"]["Enums"]["content_status"];
          stripe_product_id?: string | null;
          title: string;
          updated_at?: string;
        };
        Update: {
          cover_url?: string | null;
          created_at?: string;
          description?: string | null;
          id?: string;
          is_featured?: boolean;
          kind?: Database["public"]["Enums"]["product_kind"];
          slug?: string;
          status?: Database["public"]["Enums"]["content_status"];
          stripe_product_id?: string | null;
          title?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      profiles: {
        Row: {
          avatar_url: string | null;
          created_at: string;
          full_name: string;
          id: string;
          role: Database["public"]["Enums"]["user_role"];
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          avatar_url?: string | null;
          created_at?: string;
          full_name?: string;
          id: string;
          role?: Database["public"]["Enums"]["user_role"];
          updated_at?: string;
        };
        Update: {
          avatar_url?: string | null;
          created_at?: string;
          full_name?: string;
          id?: string;
          role?: Database["public"]["Enums"]["user_role"];
          updated_at?: string;
        };
        Relationships: [];
      };
      webhook_events: {
        Row: {
          error: string | null;
          id: string;
          payload: NonNullable<Json>;
          processed_at: string | null;
          provider: string;
          received_at: string;
          type: string;
        };
        ComputedFields: never;
        Insert: {
          error?: string | null;
          id: string;
          payload: NonNullable<Json>;
          processed_at?: string | null;
          provider: string;
          received_at?: string;
          type: string;
        };
        Update: {
          error?: string | null;
          id?: string;
          payload?: NonNullable<Json>;
          processed_at?: string | null;
          provider?: string;
          received_at?: string;
          type?: string;
        };
        Relationships: [];
      };
    };
    Views: {
      course_outline: {
        Row: {
          course_id: string;
          duration_s: number | null;
          is_preview: boolean;
          lesson_id: string;
          lesson_position: number;
          lesson_title: string;
          module_description: string | null;
          module_id: string;
          module_position: number;
          module_title: string;
        };
        ComputedFields: never;
        Relationships: [
          {
            foreignKeyName: "lessons_course_id_fkey";
            columns: ["course_id"];
            isOneToOne: false;
            referencedRelation: "course_progress";
            referencedColumns: ["course_id"];
          },
          {
            foreignKeyName: "lessons_course_id_fkey";
            columns: ["course_id"];
            isOneToOne: false;
            referencedRelation: "courses";
            referencedColumns: ["id"];
          },
        ];
      };
      course_progress: {
        Row: {
          completed_lessons: number | null;
          course_id: string;
          percent: number | null;
          total_lessons: number | null;
          user_id: string;
        };
        ComputedFields: never;
        Relationships: [
          {
            foreignKeyName: "entitlements_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      revenue_monthly: {
        Row: {
          currency: string;
          gross_cents: number | null;
          month: string | null;
          net_cents: number | null;
          orders: number | null;
          refunded_cents: number | null;
        };
        ComputedFields: never;
        Relationships: [];
      };
    };
    Functions: {
      admin_list_users: {
        Args: { p_search?: string };
        Returns: {
          created_at: string;
          email: string;
          full_name: string;
          has_purchase: boolean;
          id: string;
          last_sign_in_at: string;
          progress_percent: number;
          role: Database["public"]["Enums"]["user_role"];
        }[];
      };
      can_view_lesson: { Args: { p_lesson: string }; Returns: boolean };
      has_access: { Args: { p_product: string }; Returns: boolean };
      is_admin: { Args: Record<PropertyKey, never>; Returns: boolean };
    };
    Enums: {
      content_status: "draft" | "published" | "archived";
      course_level: "beginner" | "intermediate" | "advanced";
      entitlement_source: "order" | "manual";
      order_status:
        "pending" | "paid" | "refunded" | "partially_refunded" | "failed";
      price_type: "one_time" | "recurring";
      product_kind: "course" | "masterclass" | "community" | "bundle";
      user_role: "student" | "admin";
      video_status: "waiting" | "ready" | "errored";
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">;

type DefaultSchema = DatabaseWithoutInternals[Extract<
  keyof Database,
  "public"
>];

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R;
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R;
      }
      ? R
      : never
    : never;

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema["Tables"] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I;
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I;
      }
      ? I
      : never
    : never;

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema["Tables"] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U;
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U;
      }
      ? U
      : never
    : never;

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    keyof DefaultSchema["Enums"] | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never;

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never;

export const Constants = {
  graphql_public: {
    Enums: {},
  },
  public: {
    Enums: {
      content_status: ["draft", "published", "archived"],
      course_level: ["beginner", "intermediate", "advanced"],
      entitlement_source: ["order", "manual"],
      order_status: [
        "pending",
        "paid",
        "refunded",
        "partially_refunded",
        "failed",
      ],
      price_type: ["one_time", "recurring"],
      product_kind: ["course", "masterclass", "community", "bundle"],
      user_role: ["student", "admin"],
      video_status: ["waiting", "ready", "errored"],
    },
  },
} as const;
