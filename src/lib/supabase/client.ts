'use client';

import { createBrowserClient } from '@supabase/ssr';

export function createClient() {
  return createBrowserClient(
    'https://shpqjfpmhcckejwisvbo.supabase.co',
    'YOUR_SUPABASE_ANON_KEY_HERE'
  );
}
