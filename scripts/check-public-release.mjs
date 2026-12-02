import { loadEnv } from "vite";
import { validateProductionEnv } from "./production-env.mjs";
import { validatePublicRelease, validatePublicAuth } from "./public-release-policy.mjs";

const env = loadEnv("production", process.cwd(), "");
validateProductionEnv(env);
validatePublicRelease(env);
const response = await fetch(`${env.VITE_SUPABASE_URL}/auth/v1/settings`, {
  headers: { apikey: env.VITE_SUPABASE_PUBLISHABLE_KEY },
  signal: AbortSignal.timeout(15000),
});
if (!response.ok) throw new Error("Could not verify the production authentication settings.");
validatePublicAuth(await response.json());
console.log("Public release acknowledgements and live authentication safeguards verified; no values printed.");
