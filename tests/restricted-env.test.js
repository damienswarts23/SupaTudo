import { expect, it } from "vitest";
import { validateRestrictedEnv, validateRestrictedAuth } from "../scripts/restricted-env.mjs";

const valid = {
  VERCEL_ENV: "preview", SUPATUDO_RESTRICTED_TESTING: "true",
  VITE_SUPABASE_ENVIRONMENT: "staging",
  VITE_SUPABASE_URL: "https://xoyavflmiqfdclqbrxox.supabase.co",
  VITE_SUPABASE_PUBLISHABLE_KEY: "sb_publishable_nonsecret_test_fixture",
};
it("accepts documented Vercel metadata but rejects unknown or mismatched prefixed values", () => {
  expect(() => validateRestrictedEnv({ ...valid, VITE_VERCEL_ENV: "preview", VITE_VERCEL_URL: "example.vercel.app", VITE_VERCEL_OBSERVABILITY_CLIENT_CONFIG: "excluded-platform-config" })).not.toThrow();
  expect(() => validateRestrictedEnv({ ...valid, VITE_VERCEL_ENV: "production" })).toThrow();
  expect(() => validateRestrictedEnv({ ...valid, VITE_VERCEL_SMTP_PASSWORD: "not-a-real-password" })).toThrow();
});
it("allows only an explicit restricted Preview of the approved staging target", () => {
  expect(() => validateRestrictedEnv(valid)).not.toThrow();
  for (const patch of [
    { VERCEL_ENV: "production" }, { SUPATUDO_RESTRICTED_TESTING: "false" },
    { VITE_SUPABASE_ENVIRONMENT: "production" },
    { VITE_SUPABASE_URL: "https://gnfqjzysgsvhphslzdur.supabase.co" },
    { VITE_SUPABASE_PUBLISHABLE_KEY: "sb_secret_not_a_real_key" },
    { VITE_SMTP_PASSWORD: "not-a-real-password" },
  ]) expect(() => validateRestrictedEnv({ ...valid, ...patch })).toThrow();
});
it("refuses open signups or weakened verification without disabling existing email login", () => {
  const settings = { disable_signup: true, mailer_autoconfirm: false, external: { email: true, google: true } };
  expect(() => validateRestrictedAuth(settings)).not.toThrow();
  for (const patch of [
    { disable_signup: false }, { mailer_autoconfirm: true }, { external: { email: false, google: true } },
  ]) expect(() => validateRestrictedAuth({ ...settings, ...patch })).toThrow();
});
