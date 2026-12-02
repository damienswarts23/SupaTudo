// Platform-injected build metadata/configuration, even when not user-configured.
// Vite's envPrefix excludes these from the browser environment.
const names = new Set([
  "ENV", "TARGET_ENV", "URL", "BRANCH_URL", "PROJECT_PRODUCTION_URL",
  "DEPLOYMENT_ID", "PROJECT_ID", "OBSERVABILITY_CLIENT_CONFIG", "GIT_PROVIDER", "GIT_REPO_SLUG",
  "GIT_REPO_OWNER", "GIT_REPO_ID", "GIT_COMMIT_REF", "GIT_COMMIT_SHA",
  "GIT_COMMIT_MESSAGE", "GIT_COMMIT_AUTHOR_LOGIN", "GIT_COMMIT_AUTHOR_NAME",
  "GIT_PREVIOUS_SHA", "GIT_PULL_REQUEST_ID",
].map((name) => `VITE_VERCEL_${name}`));

export function isVercelMetadata(name, env) {
  return names.has(name) &&
    (name !== "VITE_VERCEL_ENV" || env[name] === env.VERCEL_ENV);
}
