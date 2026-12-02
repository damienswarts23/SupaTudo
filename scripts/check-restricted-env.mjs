import { loadEnv } from "vite";
import { validateRestrictedEnv, validateRestrictedAuth } from "./restricted-env.mjs";

const env = loadEnv("production", process.cwd(), "");
validateRestrictedEnv(env);
const response = await fetch(`${env.VITE_SUPABASE_URL}/auth/v1/settings`, {
  headers: { apikey: env.VITE_SUPABASE_PUBLISHABLE_KEY },
  signal: AbortSignal.timeout(15000),
});
if (!response.ok) throw new Error("Could not verify restricted staging Auth settings.");
validateRestrictedAuth(await response.json());
console.log("Restricted Preview configuration and hosted signup closure verified. Vercel access protection still requires dashboard verification.");
