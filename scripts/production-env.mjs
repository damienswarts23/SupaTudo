import { isVercelMetadata } from "./vercel-metadata.mjs";

// The original project is never a release target. Reusing the owner-approved
// existing backend requires a separate, non-browser opt-in after data review.
const originalRef = "gnfqjzysgsvhphslzdur";
const reusableRef = "xoyavflmiqfdclqbrxox";

export function validateProductionEnv(env) {
  const ref = env.SUPATUDO_PRODUCTION_REF;
  if (!/^[a-z]{20}$/.test(ref || "") || ref === originalRef)
    throw new Error("Set SUPATUDO_PRODUCTION_REF to the verified, authorized production target.");
  if (ref === reusableRef &&
      (env.SUPATUDO_REUSE_EXISTING_PROJECT !== "true" || env.SUPATUDO_DATA_REVIEW_APPROVED !== "true"))
    throw new Error("Reusing the existing backend requires explicit reuse and completed data-review acknowledgements.");
  if (env.VITE_SUPABASE_ENVIRONMENT !== "production")
    throw new Error("The production build requires VITE_SUPABASE_ENVIRONMENT=production.");
  if (env.VITE_SUPABASE_URL !== `https://${ref}.supabase.co`)
    throw new Error("The production URL must match the verified production reference exactly.");
  const key = env.VITE_SUPABASE_PUBLISHABLE_KEY;
  if (!key?.startsWith("sb_publishable_") || key.length < 25)
    throw new Error("Use a production publishable key; secret, service-role and legacy keys are not accepted here.");
  if (env.VITE_SUPABASE_KEY && env.VITE_SUPABASE_KEY !== key)
    throw new Error("Remove the legacy VITE_SUPABASE_KEY override from production.");
  for (const [name, value] of Object.entries(env)) {
    if (!name.startsWith("VITE_") || !value) continue;
    if (!new Set(["VITE_SUPABASE_ENVIRONMENT", "VITE_SUPABASE_URL", "VITE_SUPABASE_PUBLISHABLE_KEY", "VITE_SUPABASE_KEY"]).has(name) && !isVercelMetadata(name, env))
      throw new Error("Unexpected browser environment variable: " + name);
    if (/sb_secret_|service_role|supatest[123]|localhost|127\.0\.0\.1/i.test(value))
      throw new Error("Test, local or privileged configuration is not allowed in production browser variables.");
  }
}
