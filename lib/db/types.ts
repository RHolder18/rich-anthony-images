export type Database = {
  public: {
    Tables: {
      products: {
        Row: {
          id: string;
          title: string;
          description: string | null;
          price: number;
          stripe_price_id: string | null;
          image_path: string | null;
          sort_order: number | null;
          is_active: boolean;
          placement: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          title: string;
          description?: string | null;
          price: number;
          stripe_price_id?: string | null;
          image_path?: string | null;
          sort_order?: number | null;
          is_active?: boolean;
          placement?: string | null;
        };
        Update: {
          title?: string;
          description?: string | null;
          price?: number;
          stripe_price_id?: string | null;
          image_path?: string | null;
          sort_order?: number | null;
          is_active?: boolean;
          placement?: string | null;
        };
        Relationships: [];
      };
      backgrounds: {
        Row: {
          id: string;
          image_path: string | null;
          alt_text: string | null;
          active: boolean;
          sort_order: number | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          image_path: string | null;
          alt_text?: string | null;
          active?: boolean;
          sort_order?: number | null;
        };
        Update: {
          image_path?: string | null;
          alt_text?: string | null;
          active?: boolean;
          sort_order?: number | null;
        };
        Relationships: [];
      };
      inquiries: {
        Row: {
          id: string;
          name: string;
          email: string;
          message: string;
          contacted_at: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          email: string;
          message: string;
          contacted_at?: string | null;
        };
        Update: {
          name?: string;
          email?: string;
          message?: string;
          contacted_at?: string | null;
        };
        Relationships: [];
      };
      page_views: {
        Row: {
          id: string;
          path: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          path: string;
        };
        Update: {
          path?: string;
        };
        Relationships: [];
      };
      product_sizes: {
        Row: {
          id: string;
          product_id: string;
          label: string;
          width: number | null;
          height: number | null;
          price: number;
          stripe_price_id: string | null;
          sort_order: number | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          product_id: string;
          label: string;
          width?: number | null;
          height?: number | null;
          price: number;
          stripe_price_id?: string | null;
          sort_order?: number | null;
        };
        Update: {
          label?: string;
          width?: number | null;
          height?: number | null;
          price?: number;
          stripe_price_id?: string | null;
          sort_order?: number | null;
        };
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};
