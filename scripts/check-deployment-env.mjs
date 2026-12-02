// Git and CLI deployments use the same guards. No staging-to-production promotion.
if (process.env.VERCEL_ENV === "preview") {
  await import("./check-restricted-env.mjs");
} else {
  await import("./check-production-env.mjs");
}
