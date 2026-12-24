import { createClient } from "@supabase/supabase-js";
import { getSupabaseConfig } from "@/lib/supabase/config";
import type { Database } from "@/types/database";

export const dynamic = "force-dynamic";

export async function GET() {
  const headers = { "Cache-Control": "no-store" };
  try {
    // Both checks use only the same public key as a signed-out visitor.
    const { url, key } = getSupabaseConfig();
    const client = createClient<Database>(url, key, {
      auth: { persistSession: false, autoRefreshToken: false },
      global: {
        fetch: (input, init) =>
          fetch(input, { ...init, cache: "no-store", signal: AbortSignal.timeout(5000) }),
      },
    });
    const [catalog, buckets] = await Promise.all([
      client.from("destinations").select("id").limit(1),
      client.storage.listBuckets({ limit: 1 }),
    ]);
    const database = !catalog.error && Array.isArray(catalog.data);
    const storage = !buckets.error && Array.isArray(buckets.data);
    const ok = database && storage;
    return Response.json({ ok, database, storage }, { status: ok ? 200 : 503, headers });
  } catch {
    // Do not expose credentials, upstream errors or bucket names to public callers.
  }
  return Response.json({ ok: false, database: false, storage: false }, { status: 503, headers });
}
