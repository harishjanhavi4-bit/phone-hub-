export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          email: string;
          shop_name: string;
          created_at: string;
        };
        Insert: {
          id: string;
          email: string;
          shop_name?: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          email?: string;
          shop_name?: string;
          created_at?: string;
        };
      };
      stock: {
        Row: {
          id: string;
          user_id: string;
          phone_model: string;
          quantity: number;
          reorder_level: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          phone_model: string;
          quantity?: number;
          reorder_level?: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          phone_model?: string;
          quantity?: number;
          reorder_level?: number;
          created_at?: string;
          updated_at?: string;
        };
      };
      sales: {
        Row: {
          id: string;
          user_id: string;
          customer_name: string;
          phone_model: string;
          imei: string;
          price: number;
          payment_mode: string;
          sale_date: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          customer_name: string;
          phone_model: string;
          imei: string;
          price: number;
          payment_mode: string;
          sale_date: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          customer_name?: string;
          phone_model?: string;
          imei?: string;
          price?: number;
          payment_mode?: string;
          sale_date?: string;
          created_at?: string;
        };
      };
      purchases: {
        Row: {
          id: string;
          user_id: string;
          supplier_name: string;
          phone_model: string;
          quantity: number;
          cost_price: number;
          purchase_date: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          supplier_name: string;
          phone_model: string;
          quantity: number;
          cost_price: number;
          purchase_date: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          supplier_name?: string;
          phone_model?: string;
          quantity?: number;
          cost_price?: number;
          purchase_date?: string;
          created_at?: string;
        };
      };
      services: {
        Row: {
          id: string;
          user_id: string;
          customer_name: string;
          phone_model: string;
          problem: string;
          charge: number;
          status: string;
          service_date: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          customer_name: string;
          phone_model: string;
          problem: string;
          charge: number;
          status?: string;
          service_date: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          customer_name?: string;
          phone_model?: string;
          problem?: string;
          charge?: number;
          status?: string;
          service_date?: string;
          created_at?: string;
          updated_at?: string;
        };
      };
    };
  };
}
