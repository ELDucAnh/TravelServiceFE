import test from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { startServer } from "./server.mjs";

// Opt-in only. This check contacts the configured project using a publishable key.
test("Next.js can read the Supabase catalog and reach Storage without a user session", async (t) => {
  const { baseUrl } = await startServer(t);
  const response = await fetch(baseUrl + "/api/health/supabase");
  assert.equal(response.status, 200, "Check .env.local, rebuild and verify network access");
  assert.equal(response.headers.get("cache-control"), "no-store");
  assert.deepEqual(await response.json(), { ok: true, database: true, storage: true });
});

test("Supabase Auth accepts the publishable key and enables email registration", async (t) => {
  if (existsSync(".env.local")) process.loadEnvFile(".env.local");
  const response = await fetch(new URL("/auth/v1/settings", process.env.NEXT_PUBLIC_SUPABASE_URL), {
    headers: { apikey: process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY },
    signal: AbortSignal.timeout(8000),
  });
  assert.equal(response.status, 200);
  const settings = await response.json();
  assert.equal(settings.external.email, true);
  assert.equal(settings.disable_signup, false);
  if (process.env.NEXT_PUBLIC_GOOGLE_AUTH === "true") assert.equal(settings.external.google, true);
  t.diagnostic("Email confirmation required = " + !settings.mailer_autoconfirm + ", Google = " + settings.external.google);
});
