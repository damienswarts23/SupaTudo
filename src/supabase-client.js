import { createClient } from "@supabase/supabase-js";
const url = import.meta.env.VITE_SUPABASE_URL;
const key =
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
  import.meta.env.VITE_SUPABASE_KEY;
const environment = import.meta.env.VITE_SUPABASE_ENVIRONMENT;
function publicKey(value) {
  if (value?.startsWith("sb_publishable_")) return true;
  try {
    return (
      JSON.parse(
        atob(value.split(".")[1].replace(/-/g, "+").replace(/_/g, "/")),
      ).role === "anon"
    );
  } catch {
    return false;
  }
}
// Explicit opt-in prevents the old local environment from contacting the original project.
export const configured = Boolean(
  ["staging", "production"].includes(environment) &&
  url?.startsWith("https://") &&
  publicKey(key),
);
export default configured
  ? createClient(url, key, {
      auth: {
        flowType: "pkce",
        persistSession: true,
        autoRefreshToken: true,
        // src/lib/auth-callback.js consumes callbacks exactly once and surfaces errors.
        detectSessionInUrl: false,
      },
    })
  : null;
