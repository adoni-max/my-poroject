import { createBrowserClient } from '@supabase/ssr'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

export const createClient = () =>
  createBrowserClient(supabaseUrl, supabaseAnonKey)

let _client: ReturnType<typeof createClient> | null = null

export const getSupabase = () => {
  if (typeof window === 'undefined') {
    return createClient()
  }
  if (!_client) _client = createClient()
  return _client
}
