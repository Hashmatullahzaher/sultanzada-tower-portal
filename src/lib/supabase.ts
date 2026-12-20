import { createClient, type SupabaseClient } from '@supabase/supabase-js'

// The Supabase address and public ("anon") key are set at build time
// (VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY). The anon key is meant to be
// public: what each visitor may read or change is enforced by the database's
// row-level security rules in supabase/setup.sql, not by hiding this key.
const url = (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.trim()
const anonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined)?.trim()

export const supabase: SupabaseClient | null =
  url && anonKey
    ? createClient(url, anonKey, {
        auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, storageKey: 'sultanzada-portal-auth' },
      })
    : null

export const backendConnected = supabase !== null

export const MEDIA_BUCKET = 'media'
