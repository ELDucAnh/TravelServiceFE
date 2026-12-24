import { cache } from "react";
import { cookies } from "next/headers";
import { revalidateTag, unstable_cache } from "next/cache";
import { createClient as createSupabase } from "@supabase/supabase-js";
import type { Database } from "@/types/database";
import { sessionConfig, hasSession } from "./session";
import { createClient } from "./server";

const tag = "public-catalog";
const lifetime = 60;

export function refreshCatalog() {
  revalidateTag(tag);
}

// Only the anonymous client has a shared cache. It has no access to cookies
// or to the credentials used by SSR, even when revalidating in the background.
function anonymousClient() {
  const { url, key } = sessionConfig();
  return createSupabase<Database>(url, key, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
    global: {
      fetch(input, init) {
        return init?.method === "GET"
          ? fetch(input, {
              ...init,
              next: { revalidate: lifetime, tags: [tag] },
            })
          : fetch(input, { ...init, cache: "no-store" });
      },
    },
  });
}

export const catalogClient = cache(async () =>
  hasSession((await cookies()).getAll()) ? createClient() : anonymousClient(),
);

// This RPC returns totals for published places only. No visitor token or
// personal workspace is ever accepted as an argument or used as the cache key.
const aggregate = unstable_cache(
  async (project: string) => {
    if (project !== sessionConfig().url) throw Error("Invalid catalog project");
    const { data, error } = await anonymousClient().rpc("travel", {
      op: "stats",
      token: crypto.randomUUID(),
      p: {},
    });
    if (error) throw error;
    return data;
  },
  ["public-place-totals"],
  { revalidate: lifetime, tags: [tag] },
);

export function publicPlaceTotals() {
  return aggregate(sessionConfig().url);
}
