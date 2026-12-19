import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import type { Database } from "@/types/database";
import { sessionConfig } from "./session";

// Server Components read cookies. Route handlers that update the session must
// pass the headers they return so refreshed credentials are never cached.
export async function createClient(responseHeaders?: Headers) {
  const { url, key, cookieOptions } = sessionConfig();
  const cookieStore = await cookies();

  return createServerClient<Database>(url, key, {
    cookieOptions,
    global: { fetch: (input, init) => fetch(input, { ...init, cache: "no-store" }) },
    cookies: {
      getAll: () => cookieStore.getAll(),
      setAll(cookiesToSet, headers) {
        if (!responseHeaders) return;
        for (const [name, value] of Object.entries(headers)) {
          responseHeaders.set(name, value);
        }
        for (const { name, value, options } of cookiesToSet) {
          cookieStore.set(name, value, options);
        }
      },
    },
  });
}
