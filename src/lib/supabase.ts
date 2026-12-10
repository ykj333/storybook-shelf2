import { createClient, type SupabaseClient } from '@supabase/supabase-js';

export const SUPABASE_URL =
  process.env.NEXT_PUBLIC_SUPABASE_URL ||
  'https://lweubrgwsakzavnkkqbn.supabase.co';

export const SUPABASE_ANON_KEY =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imx3ZXVicmd3c2FremF2bmtrcWJuIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzU5Njc4MjQsImV4cCI6MjA5MTU0MzgyNH0.3ZcMZXCoIHj3p4ZuwUwG4NH-QO_wM9XGSR94TIAT8Ds';

export const SUPABASE_STORAGE_BUCKET = 'storybook-shelf2-assets';

let cachedClient: SupabaseClient | null = null;

export function getSupabaseClient(): SupabaseClient {
  if (!cachedClient) {
    cachedClient = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    });
  }
  return cachedClient;
}

export const supabase: SupabaseClient = getSupabaseClient();
