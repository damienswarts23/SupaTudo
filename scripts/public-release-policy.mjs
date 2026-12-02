export function validatePublicRelease(env) {
  for (const key of ["SUPATUDO_PUBLIC_RELEASE_APPROVED", "SUPATUDO_LEGAL_REVIEW_APPROVED", "SUPATUDO_DATA_REVIEW_APPROVED"])
    if (env[key] !== "true") throw new Error("Public release remains blocked: " + key);
  if (env.SUPATUDO_PUBLIC_ORIGIN !== "https://supatudo.vercel.app")
    throw new Error("Public release must use the verified permanent SupaTudo origin.");
  if (env.VERCEL_ENV !== "production" || env.VERCEL_GIT_COMMIT_REF !== "main")
    throw new Error("Public production deployments must come from main.");
  if (env.VERCEL_PROJECT_ID !== "prj_eGNZkyWLsSKtvl6KuVHqAepOQ2G8")
    throw new Error("Public release must use the existing authorized Vercel project.");
}

export function validatePublicAuth(settings) {
  if (settings.mailer_autoconfirm !== false || settings.external?.email !== true || settings.external?.google !== true)
    throw new Error("Public release must preserve email verification and the working email/Google providers.");
}
