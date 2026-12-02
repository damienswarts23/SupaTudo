import { expect, it } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import { readFile, readdir } from "node:fs/promises";

it("creates a fresh production schema with no users or seed records, six RLS tables and no anonymous grants", async () => {
  const db = new PGlite();
  try {
    await db.exec(`
      create role anon; create role authenticated;
      create schema auth; create table auth.users(id uuid primary key);
      create function auth.uid() returns uuid language sql as
        $$select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid$$;
      grant usage on schema auth to authenticated,anon;
      grant execute on function auth.uid() to authenticated,anon;
    `);
    for (const name of (await readdir("supabase/migrations")).sort())
      await db.exec(await readFile(`supabase/migrations/${name}`, "utf8"));
    const [counts, rls, grants] = await db.exec(
      await readFile("supabase/production/verify.sql", "utf8"),
    );
    expect(counts.rows).toHaveLength(7);
    expect(counts.rows.every((row) => Number(row.rows) === 0)).toBe(true);
    expect(rls.rows).toHaveLength(6);
    expect(rls.rows.every((row) => row.rls_enabled)).toBe(true);
    expect(grants.rows).toEqual([]);
    await db.exec('alter table public."TodoList" validate constraint task_name_valid');
  } finally {
    await db.close();
  }
}, 30000);
