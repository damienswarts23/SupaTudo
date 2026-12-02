// Vercel's Ignored Build Step: 0 skips, 1 builds.
// Only the explicitly approved preview branch may deploy automatically.
const approved = process.env.VERCEL_ENV === "preview" &&
  process.env.VERCEL_GIT_COMMIT_REF === "preview" &&
  process.env.SUPATUDO_RESTRICTED_TESTING === "true";
console.log(approved ? "Approved restricted preview branch." : "Automatic deployment is not approved for this branch/environment.");
process.exit(approved ? 1 : 0);
