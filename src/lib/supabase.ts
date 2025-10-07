import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

export type Database = {
  public: {
    Tables: {
      users: {
        Row: {
          id: string
          email: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          email: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          email?: string
          created_at?: string
          updated_at?: string
        }
      }
      deposits: {
        Row: {
          id: string
          user_id: string
          amount: number
          deposit_date: string
          notes?: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          amount: number
          deposit_date: string
          notes?: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          amount?: number
          deposit_date?: string
          notes?: string
          created_at?: string
          updated_at?: string
        }
      }
      trades: {
        Row: {
          id: string
          user_id: string
          symbol: string
          status: 'open' | 'closed'
          quantity: number
          buy_price: number
          sell_price?: number
          usdt_amount: number
          profit_loss?: number
          trade_date: string
          close_date?: string
          notes?: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          symbol: string
          status?: 'open' | 'closed'
          quantity: number
          buy_price: number
          sell_price?: number
          usdt_amount: number
          profit_loss?: number
          trade_date: string
          close_date?: string
          notes?: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          symbol?: string
          status?: 'open' | 'closed'
          quantity?: number
          buy_price?: number
          sell_price?: number
          usdt_amount?: number
          profit_loss?: number
          trade_date?: string
          close_date?: string
          notes?: string
          created_at?: string
          updated_at?: string
        }
      }
      portfolio: {
        Row: {
          id: string
          user_id: string
          symbol: string
          quantity: number
          current_price?: number
          current_value?: number
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          symbol: string
          quantity: number
          current_price?: number
          current_value?: number
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          symbol?: string
          quantity?: number
          current_price?: number
          current_value?: number
          created_at?: string
          updated_at?: string
        }
      }
    }
  }
}
