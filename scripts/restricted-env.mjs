import { isVercelMetadata } from "./vercel-metadata.mjs";

export function validateRestrictedEnv(env) {
  if (env.VERCEL_ENV !== "preview" || env.SUPATUDO_RESTRICTED_TESTING !== "true")
    throw new Error("Restricted testing requires an explicit Preview deployment; production promotion is forbidden.");
  if (env.VITE_SUPABASE_ENVIRONMENT !== "staging" ||
      env.VITE_SUPABASE_URL !== "https://xoyavflmiqfdclqbrxox.supabase.co")
    throw new Error("Restricted testing may use only the approved SupaTudo-Staging backend.");
  const key = env.VITE_SUPABASE_PUBLISHABLE_KEY;
  if (!key?.startsWith("sb_publishable_") || key.length < 25)
    throw new Error("Restricted testing requires a public publishable key.");
  if (env.VITE_SUPABASE_KEY && env.VITE_SUPABASE_KEY !== key)
    throw new Error("Remove the legacy VITE_SUPABASE_KEY override.");
  const allowed = new Set(["VITE_SUPABASE_ENVIRONMENT", "VITE_SUPABASE_URL", "VITE_SUPABASE_PUBLISHABLE_KEY", "VITE_SUPABASE_KEY"]);
  for (const [name, value] of Object.entries(env))
    if (name.startsWith("VITE_") && value && !allowed.has(name) && !isVercelMetadata(name, env))
      throw new Error("Unexpected browser environment variable: " + name);
}

export function validateRestrictedAuth(settings) {
  if (settings.disable_signup !== true || settings.mailer_autoconfirm !== false ||
      settings.external?.email !== true || settings.external?.google !== true)
    throw new Error("Hosted signup closure, email verification and existing-user providers must be confirmed before building.");
}
