import { expect, it } from "vitest";
import { validateProductionEnv } from "../scripts/production-env.mjs";

const ref = "abcdefghijklmnopqrst";
const valid = {
  SUPATUDO_PRODUCTION_REF: ref,
  VITE_SUPABASE_ENVIRONMENT: "production",
  VITE_SUPABASE_URL: `https://${ref}.supabase.co`,
  VITE_SUPABASE_PUBLISHABLE_KEY: "sb_publishable_nonsecret_test_fixture",
};
it("permits only documented platform metadata alongside production settings", () => {
  expect(() => validateProductionEnv({ ...valid, VERCEL_ENV: "production", VITE_VERCEL_ENV: "production" })).not.toThrow();
  expect(() => validateProductionEnv({ ...valid, VERCEL_ENV: "production", VITE_VERCEL_ENV: "preview" })).toThrow();
  expect(() => validateProductionEnv({ ...valid, VITE_VERCEL_SMTP_PASSWORD: "not-a-real-password" })).toThrow();
});
it("accepts only an explicitly identified separate production project", () => {
  expect(() => validateProductionEnv(valid)).not.toThrow();
  for (const blocked of ["gnfqjzysgsvhphslzdur", "xoyavflmiqfdclqbrxox"])
    expect(() => validateProductionEnv({ ...valid, SUPATUDO_PRODUCTION_REF: blocked, VITE_SUPABASE_URL: `https://${blocked}.supabase.co` })).toThrow();
});
it("permits the approved existing backend only after explicit reuse and data review", () => {
  const reused = { ...valid, SUPATUDO_PRODUCTION_REF: "xoyavflmiqfdclqbrxox", VITE_SUPABASE_URL: "https://xoyavflmiqfdclqbrxox.supabase.co" };
  for (const patch of [{}, { SUPATUDO_REUSE_EXISTING_PROJECT: "true" }, { SUPATUDO_DATA_REVIEW_APPROVED: "true" }])
    expect(() => validateProductionEnv({ ...reused, ...patch })).toThrow();
  expect(() => validateProductionEnv({ ...reused, SUPATUDO_REUSE_EXISTING_PROJECT: "true", SUPATUDO_DATA_REVIEW_APPROVED: "true" })).not.toThrow();
  expect(() => validateProductionEnv({ ...valid, SUPATUDO_PRODUCTION_REF: "gnfqjzysgsvhphslzdur", VITE_SUPABASE_URL: "https://gnfqjzysgsvhphslzdur.supabase.co", SUPATUDO_REUSE_EXISTING_PROJECT: "true", SUPATUDO_DATA_REVIEW_APPROVED: "true" })).toThrow();
});
it("rejects staging builds, mismatched URLs, privileged keys and extra browser secrets", () => {
  for (const patch of [
    { VITE_SUPABASE_ENVIRONMENT: "staging" },
    { VITE_SUPABASE_URL: "https://another.supabase.co" },
    { VITE_SUPABASE_PUBLISHABLE_KEY: "sb_secret_not_a_real_key" },
    { VITE_SMTP_PASSWORD: "not-a-real-password" },
    { VITE_SUPABASE_KEY: "different-key" },
  ]) expect(() => validateProductionEnv({ ...valid, ...patch })).toThrow();
});
