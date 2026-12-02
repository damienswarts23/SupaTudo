import fs from "node:fs/promises";
import assert from "node:assert/strict";
import { createClient } from "@supabase/supabase-js";
const raw = await fs.readFile(".env.local", "utf8");
const config = Object.fromEntries(
  raw
    .split(/\r?\n/)
    .map((l) => l.match(/^([A-Z_]+)=(.*)$/))
    .filter(Boolean)
    .map((m) => [m[1], m[2]]),
);
assert.equal(
  config.VITE_SUPABASE_URL,
  "https://xoyavflmiqfdclqbrxox.supabase.co",
);
assert.equal(config.VITE_SUPABASE_ENVIRONMENT, "staging");
const client = createClient(
  config.VITE_SUPABASE_URL,
  config.VITE_SUPABASE_PUBLISHABLE_KEY,
  {
    auth: {
      flowType: "pkce",
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  },
);
const { data, error } = await client.auth.signInWithOAuth({
  provider: "google",
  options: {
    redirectTo: "http://localhost:5173/?auth=callback",
    skipBrowserRedirect: true,
  },
});
assert.ok(!error);
const url = new URL(data.url);
assert.equal(url.host, "xoyavflmiqfdclqbrxox.supabase.co");
assert.equal(url.searchParams.get("code_challenge_method"), "s256");
assert.ok(url.searchParams.get("code_challenge"));
const response = await fetch(url, { redirect: "manual" });
assert.equal(response.status, 302);
const location = new URL(response.headers.get("location"));
assert.equal(location.hostname, "accounts.google.com");
assert.equal(
  location.searchParams.get("redirect_uri"),
  "https://xoyavflmiqfdclqbrxox.supabase.co/auth/v1/callback",
);
assert.ok(location.searchParams.get("client_id"));
assert.ok(location.searchParams.get("state"));
console.log(
  "PASS: Supabase Google authorize endpoint redirects to Google with a client ID, OAuth state, the exact staging callback and a PKCE challenge.",
);
console.log(
  "Google credential entry/consent and final browser code exchange have not been exercised by this protocol check.",
);
