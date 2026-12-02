import { it, expect } from "vitest";
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import process from "node:process";

it("skips automatic builds from unapproved branches and production environments", () => {
  const run = (overrides) => spawnSync(process.execPath, ["scripts/ignore-unapproved-build.mjs"], {
    env: { ...process.env, VERCEL_ENV: "preview", VERCEL_GIT_COMMIT_REF: "preview", SUPATUDO_RESTRICTED_TESTING: "true", ...overrides },
  }).status;
  expect(run({})).toBe(1);
  for (const overrides of [
    { VERCEL_ENV: "production" }, { VERCEL_GIT_COMMIT_REF: "main" },
    { VERCEL_GIT_COMMIT_REF: "unapproved" }, { SUPATUDO_RESTRICTED_TESTING: "false" },
  ]) expect(run(overrides)).toBe(0);
});

it("allows main production builds after owner release and data approval", () => {
  const approved = {
    ...process.env, VERCEL_ENV: "production", VERCEL_GIT_COMMIT_REF: "main",
    VERCEL_PROJECT_ID: "prj_eGNZkyWLsSKtvl6KuVHqAepOQ2G8",
    SUPATUDO_PUBLIC_ORIGIN: "https://supatudo.vercel.app",
    SUPATUDO_PUBLIC_RELEASE_APPROVED: "true",
    SUPATUDO_DATA_REVIEW_APPROVED: "true",
  };
  const run = (env) => spawnSync(process.execPath, ["scripts/ignore-unapproved-build.mjs"], { env }).status;
  expect(run(approved)).toBe(1);
  expect(run({ ...approved, SUPATUDO_PUBLIC_RELEASE_APPROVED: "false" })).toBe(0);
  expect(run({ ...approved, SUPATUDO_LEGAL_REVIEW_APPROVED: "false" })).toBe(1);
  expect(run({ ...approved, VERCEL_GIT_COMMIT_REF: "other" })).toBe(0);
});

it("deploys production only from main and routes builds through the environment guards", () => {
  const config = JSON.parse(readFileSync("vercel.json", "utf8"));
  expect(config.git.deploymentEnabled.main).toBe(true);
  expect(config.git.deploymentEnabled.preview).toBe(false);
  expect(config.buildCommand).toBe("npm run build:vercel");
  expect(config.outputDirectory).toBe("dist");
  expect(config.ignoreCommand).toBe("node scripts/ignore-unapproved-build.mjs");
});
