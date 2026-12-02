import { expect, it } from "vitest";
import { readFile } from "node:fs/promises";
it("keeps the approved CSS unchanged, including desktop/tablet/mobile proportions and timings", async () => {
  const baseline = await readFile(
    "tests/fixtures/approved-workspace.html",
    "utf8",
  );
  const css = baseline.match(/<style>([\s\S]*?)<\/style>/)[1];
  expect((await readFile("src/index.css", "utf8")).trim()).toBe(css.trim());
});
it("keeps every approved SVG path rather than substituting a new icon set", async () => {
  const baseline = await readFile(
    "tests/fixtures/approved-workspace.html",
    "utf8",
  );
  const paths = baseline.match(/const paths=(\{.*?\});const icon=/s)[1];
  expect(await readFile("src/components/Icon.jsx", "utf8")).toContain(paths);
});
