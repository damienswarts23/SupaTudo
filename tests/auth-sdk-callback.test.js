import { expect, it, vi } from "vitest";
import { Buffer } from "node:buffer";
import { createClient } from "@supabase/supabase-js";
import { initializeAuth } from "../src/lib/auth-callback";
const storageKey = "sb-callback-test-auth-token";
function setup({ verifier = true, fail = false } = {}) {
  const entries = new Map();
  if (verifier)
    entries.set(
      `${storageKey}-code-verifier`,
      JSON.stringify("test-verifier-".repeat(6)),
    );
  const storage = {
    getItem: (key) => entries.get(key) || null,
    setItem: (key, value) => entries.set(key, value),
    removeItem: (key) => entries.delete(key),
  };
  const user = {
    id: "11111111-1111-4111-8111-111111111111",
    aud: "authenticated",
    app_metadata: { provider: "google" },
    user_metadata: {},
    created_at: "2026-01-01T00:00:00Z",
  };
  const encode = (value) =>
    Buffer.from(JSON.stringify(value)).toString("base64url");
  const token = `${encode({ alg: "HS256", typ: "JWT" })}.${encode({ sub: user.id, exp: Math.floor(Date.now() / 1000) + 3600 })}.test-signature`;
  const fetch = vi.fn(async (input, init) => {
    expect(String(input)).toBe(
      "https://callback-test.supabase.co/auth/v1/token?grant_type=pkce",
    );
    const body = JSON.parse(init.body);
    expect(body.auth_code).toBe("test-code");
    expect(body.code_verifier).toBe("test-verifier-".repeat(6));
    return new Response(
      JSON.stringify(
        fail
          ? { error: "invalid_grant", error_description: "Expired code" }
          : {
              access_token: token,
              refresh_token: "test-only-refresh-token",
              expires_in: 3600,
              token_type: "bearer",
              user,
            },
      ),
      {
        status: fail ? 400 : 200,
        headers: { "Content-Type": "application/json" },
      },
    );
  });
  const client = createClient(
    "https://callback-test.supabase.co",
    "test-public-key",
    {
      global: { fetch },
      auth: {
        storageKey,
        storage,
        persistSession: true,
        autoRefreshToken: false,
        detectSessionInUrl: false,
        flowType: "pkce",
      },
    },
  );
  return { client, fetch, entries };
}
it("the real SDK exchanges the callback code with its stored PKCE verifier and persists the returned session", async () => {
  const { client, fetch, entries } = setup();
  const result = await initializeAuth(
    client,
    "http://localhost:5173/?auth=callback&code=test-code",
  );
  expect(result.error).toBe("");
  expect(result.session.user.id).toBe("11111111-1111-4111-8111-111111111111");
  expect(fetch).toHaveBeenCalledTimes(1);
  expect(entries.has(storageKey)).toBe(true);
  expect(entries.has(`${storageKey}-code-verifier`)).toBe(false);
  const restored = await client.auth.getSession();
  expect(restored.data.session.user.id).toBe(result.session.user.id);
});
it("the real SDK rejects a callback without its PKCE verifier without making a token request", async () => {
  const { client, fetch } = setup({ verifier: false });
  const result = await initializeAuth(
    client,
    "http://localhost:5173/?auth=verify&code=test-code",
  );
  expect(result.session).toBeNull();
  expect(result.error).toContain("browser where you started");
  expect(fetch).not.toHaveBeenCalled();
});
it("expired code errors cannot become an authenticated session", async () => {
  const { client, entries } = setup({ fail: true });
  const result = await initializeAuth(
    client,
    "http://localhost:5173/?auth=callback&code=test-code",
  );
  expect(result.session).toBeNull();
  expect(result.error).not.toBe("");
  expect(entries.has(storageKey)).toBe(false);
});
