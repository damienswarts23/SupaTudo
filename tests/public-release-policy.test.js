import { expect, it } from "vitest";
import { validatePublicRelease, validatePublicAuth } from "../scripts/public-release-policy.mjs";

const approved = {
  SUPATUDO_PUBLIC_RELEASE_APPROVED: "true",
  SUPATUDO_DATA_REVIEW_APPROVED: "true", SUPATUDO_PUBLIC_ORIGIN: "https://supatudo.vercel.app",
  VERCEL_ENV: "production", VERCEL_GIT_COMMIT_REF: "main",
  VERCEL_PROJECT_ID: "prj_eGNZkyWLsSKtvl6KuVHqAepOQ2G8",
};
it("requires owner release and data acknowledgements, the exact project/origin and main production environment", () => {
  expect(() => validatePublicRelease(approved)).not.toThrow();
  expect(() => validatePublicRelease({ ...approved, SUPATUDO_LEGAL_REVIEW_APPROVED: "false" })).not.toThrow();
  for (const key of Object.keys(approved))
    expect(() => validatePublicRelease({ ...approved, [key]: "unapproved" })).toThrow();
});
it("requires verified email authentication without making optional Google a launch gate", () => {
  const settings = { mailer_autoconfirm: false, external: { email: true, google: true } };
  expect(() => validatePublicAuth(settings)).not.toThrow();
  expect(() => validatePublicAuth({ ...settings, external: { email: true, google: false } })).not.toThrow();
  for (const patch of [{ mailer_autoconfirm: true }, { external: { email: false, google: true } }])
    expect(() => validatePublicAuth({ ...settings, ...patch })).toThrow();
});
