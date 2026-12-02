import { it, expect } from "vitest";
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import process from "node:process";

it("allows automatic builds only for the restricted preview branch", () => {
  const run = (overrides) => spawnSync(process.execPath, ["scripts/ignore-unapproved-build.mjs"], {
    env: { ...process.env, VERCEL_ENV: "preview", VERCEL_GIT_COMMIT_REF: "preview", SUPATUDO_RESTRICTED_TESTING: "true", ...overrides },
  }).status;
  expect(run({})).toBe(1);
  for (const overrides of [
    { VERCEL_ENV: "production" }, { VERCEL_GIT_COMMIT_REF: "main" },
    { VERCEL_GIT_COMMIT_REF: "unapproved" }, { SUPATUDO_RESTRICTED_TESTING: "false" },
  ]) expect(run(overrides)).toBe(0);
});

it("keeps production Git deployment blocked and routes builds through the environment guards", () => {
  const config = JSON.parse(readFileSync("vercel.json", "utf8"));
  expect(config.git.deploymentEnabled.main).toBe(false);
  expect(config.git.deploymentEnabled.preview).toBe(true);
  expect(config.buildCommand).toBe("npm run build:vercel");
  expect(config.outputDirectory).toBe("dist");
  expect(config.ignoreCommand).toBe("node scripts/ignore-unapproved-build.mjs");
});
