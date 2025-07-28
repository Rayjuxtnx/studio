
'use client';

import { createBrowserClient } from '@supabase/ssr';

export function createClient() {
  return createBrowserClient(
    'https://shpqjfpmhcckejwisvbo.supabase.co',
    'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InNocHFqZnBtaGNja2Vqd2lzdmJvIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTM3MjY5NTgsImV4cCI6MjA2OTMwMjk1OH0.UCniI0eOEsBTuyjiPGjSyD54hpqCKL8ccwtgxNubcbs',
    {
      global: {
        fetch: (input, init) => {
          // This is a workaround for a bug in Supabase where the fetch options are not correctly passed
          // in some environments. By explicitly setting the cache to 'no-store', we can avoid issues
          // with stale data or incorrect request headers that can cause authentication problems.
          return fetch(input, { ...init, cache: 'no-store' });
        },
      },
      auth: {
        // This ensures that the PKCE flow is used for authentication, which is more secure
        // and can help resolve redirect issues in certain environments like iframes or complex
        // browser security settings.
        flowType: 'pkce',
      }
    }
  );
}
