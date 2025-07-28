
'use client';

import { createBrowserClient } from '@supabase/ssr';

export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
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
