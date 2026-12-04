export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type SessionStatus = "open" | "closed";
export type OrderStatus = "pending" | "completed" | "cancelled";

export interface Database {
  public: {
    Tables: {
      daily_sessions: {
        Row: {
          id: string;
          business_date: string;
          status: SessionStatus;
          opened_at: string;
          closed_at: string | null;
          total_sales: number;
          orders_count: number;
        };
        Insert: {
          id?: string;
          business_date?: string;
          status?: SessionStatus;
          opened_at?: string;
          closed_at?: string | null;
          total_sales?: number;
          orders_count?: number;
        };
        Update: {
          id?: string;
          business_date?: string;
          status?: SessionStatus;
          opened_at?: string;
          closed_at?: string | null;
          total_sales?: number;
          orders_count?: number;
        };
        Relationships: [];
      };
      categories: {
        Row: {
          id: string;
          name: string;
          sort_order: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          sort_order?: number;
          created_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          sort_order?: number;
          created_at?: string;
        };
        Relationships: [];
      };
      products: {
        Row: {
          id: string;
          category_id: string;
          name: string;
          variant: string | null;
          price: number;
          is_active: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          category_id: string;
          name: string;
          variant?: string | null;
          price: number;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          category_id?: string;
          name?: string;
          variant?: string | null;
          price?: number;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "products_category_id_fkey";
            columns: ["category_id"];
            isOneToOne: false;
            referencedRelation: "categories";
            referencedColumns: ["id"];
          },
        ];
      };
      orders: {
        Row: {
          id: string;
          session_id: string;
          order_number: number;
          customer_name: string;
          notes: string | null;
          status: OrderStatus;
          total: number;
          amount_paid: number | null;
          change_given: number | null;
          created_at: string;
          completed_at: string | null;
        };
        Insert: {
          id?: string;
          session_id: string;
          order_number?: number;
          customer_name: string;
          notes?: string | null;
          status?: OrderStatus;
          total?: number;
          amount_paid?: number | null;
          change_given?: number | null;
          created_at?: string;
          completed_at?: string | null;
        };
        Update: {
          id?: string;
          session_id?: string;
          order_number?: number;
          customer_name?: string;
          notes?: string | null;
          status?: OrderStatus;
          total?: number;
          amount_paid?: number | null;
          change_given?: number | null;
          created_at?: string;
          completed_at?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "orders_session_id_fkey";
            columns: ["session_id"];
            isOneToOne: false;
            referencedRelation: "daily_sessions";
            referencedColumns: ["id"];
          },
        ];
      };
      order_items: {
        Row: {
          id: string;
          order_id: string;
          product_id: string;
          product_name_snapshot: string;
          variant_snapshot: string | null;
          unit_price_snapshot: number;
          quantity: number;
          subtotal: number;
        };
        Insert: {
          id?: string;
          order_id: string;
          product_id: string;
          product_name_snapshot: string;
          variant_snapshot?: string | null;
          unit_price_snapshot: number;
          quantity: number;
          subtotal: number;
        };
        Update: {
          id?: string;
          order_id?: string;
          product_id?: string;
          product_name_snapshot?: string;
          variant_snapshot?: string | null;
          unit_price_snapshot?: number;
          quantity?: number;
          subtotal?: number;
        };
        Relationships: [
          {
            foreignKeyName: "order_items_order_id_fkey";
            columns: ["order_id"];
            isOneToOne: false;
            referencedRelation: "orders";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "order_items_product_id_fkey";
            columns: ["product_id"];
            isOneToOne: false;
            referencedRelation: "products";
            referencedColumns: ["id"];
          },
        ];
      };
    };
    Views: Record<string, never>;
    Functions: {
      close_daily_session: {
        Args: {
          p_session_id: string;
        };
        Returns: Database["public"]["Tables"]["daily_sessions"]["Row"];
      };
      delete_closed_session: {
        Args: {
          p_session_id: string;
        };
        Returns: string;
      };
    };
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
}

export type DailySession = Database["public"]["Tables"]["daily_sessions"]["Row"];
export type Category = Database["public"]["Tables"]["categories"]["Row"];
export type Product = Database["public"]["Tables"]["products"]["Row"];
export type Order = Database["public"]["Tables"]["orders"]["Row"];
export type OrderItem = Database["public"]["Tables"]["order_items"]["Row"];
