// Vercel's Ignored Build Step: 0 skips, 1 builds.
// main stays disabled in vercel.json until legal/data/OAuth closeout. These
// additional gates prevent accidental production builds if that switch changes.
import { validatePublicRelease } from "./public-release-policy.mjs";
const preview = process.env.VERCEL_ENV === "preview" &&
  process.env.VERCEL_GIT_COMMIT_REF === "preview" &&
  process.env.SUPATUDO_RESTRICTED_TESTING === "true";
let production = false;
try {
  validatePublicRelease(process.env);
  production = true;
} catch { /* Unresolved release gates skip production builds. */ }
const approved = preview || production;
console.log(approved ? "Approved deployment environment." : "Automatic deployment is not approved for this branch/environment.");
process.exit(approved ? 1 : 0);
