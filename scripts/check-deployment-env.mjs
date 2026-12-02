// Git and CLI deployments share the same gates. Backend reuse is explicit.
if (process.env.VERCEL_ENV === "preview") {
  await import("./check-restricted-env.mjs");
} else if (process.env.VERCEL_ENV === "production") {
  await import("./check-public-release.mjs");
} else {
  await import("./check-production-env.mjs");
}
