'use client';

import { createBrowserClient } from '@supabase/ssr';

export function createClient() {
  return createBrowserClient(
    'https://shpqjfpmhcckejwisvbo.supabase.co',
    'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InNocHFqZnBtaGNja2Vqd2lzdmJvIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTM3MjY5NTgsImV4cCI6MjA2OTMwMjk1OH0.UCniI0eOEsBTuyjiPGjSyD54hpqCKL8ccwtgxNubcbs'
  );
}
