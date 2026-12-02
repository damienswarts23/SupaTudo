import { isVercelMetadata } from "./vercel-metadata.mjs";

// Public identifiers, deliberately blocked from production builds.
const nonProductionRefs = new Set([
  "gnfqjzysgsvhphslzdur", // Original project: never modify or deploy against it.
  "xoyavflmiqfdclqbrxox", // SupaTudo-Staging.
]);

export function validateProductionEnv(env) {
  const ref = env.SUPATUDO_PRODUCTION_REF;
  if (!/^[a-z]{20}$/.test(ref || "") || nonProductionRefs.has(ref))
    throw new Error("Set SUPATUDO_PRODUCTION_REF to the verified NEW production project reference.");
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
