import fs from "node:fs/promises";
import assert from "node:assert/strict";
import { createClient } from "@supabase/supabase-js";
const parse = (s) =>
  Object.fromEntries(
    s
      .split(/\r?\n/)
      .map((l) => l.match(/^([A-Z_0-9]+)=(.*)$/))
      .filter(Boolean)
      .map((m) => [m[1], m[2].trim()]),
  );
const config = parse(await fs.readFile(".env.local", "utf8")),
  test = parse(await fs.readFile(".env.staging-test.local", "utf8"));
assert.equal(
  config.VITE_SUPABASE_URL,
  "https://xoyavflmiqfdclqbrxox.supabase.co",
);
assert.equal(config.VITE_SUPABASE_ENVIRONMENT, "staging");
const clients = [0, 1].map(() =>
  createClient(config.VITE_SUPABASE_URL, config.VITE_SUPABASE_PUBLISHABLE_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
  }),
);
async function checked(query, label) {
  const { data, error } = await query;
  assert.ok(!error, label);
  return data;
}
const users = [];
for (let i = 0; i < 2; i++)
  users.push(
    (
      await checked(
        clients[i].auth.signInWithPassword({
          email: test[`TEST_EMAIL_${i + 1}`],
          password: test[`TEST_PASSWORD_${i + 1}`],
        }),
        "Verified login",
      )
    ).user.id,
  );
const active = (
  await checked(
    clients[0].from("focus_sessions").select("*").eq("status", "running"),
    "Read soak session",
  )
)[0];
assert.ok(active, "A running test session must exist for this check");
assert.ok(
  Date.parse(active.ends_at) > Date.now() + 10000,
  "Only test premature completion while safely before the actual deadline",
);
const early = await clients[0].rpc("focus_action", {
  action: "complete",
  session_uuid: active.id,
});
assert.ok(early.error, "Premature completion must be rejected");
const forged = await clients[0]
  .from("focus_sessions")
  .update({
    status: "completed",
    remaining_seconds: 0,
    completed_at: new Date().toISOString(),
  })
  .eq("id", active.id);
assert.ok(forged.error, "Direct focus writes must be rejected");
const duplicate = await clients[0].rpc("focus_action", { action: "start" });
assert.ok(duplicate.error, "Only one active focus session per user");
const unchanged = await checked(
  clients[0].from("focus_sessions").select("*").eq("id", active.id).single(),
  "Read protected timer",
);
assert.equal(unchanged.status, "running");
assert.equal(unchanged.ends_at, active.ends_at);
const invalidName = await clients[1]
  .from("TodoList")
  .insert({ user_id: users[1], name: "x".repeat(201) });
assert.ok(
  invalidName.error,
  "Database enforces task length for direct clients",
);
const blankName = await clients[1]
  .from("task_lists")
  .insert({ user_id: users[1], name: "   " });
assert.ok(blankName.error, "Database enforces nonblank list names");
const task = (
  await checked(
    clients[0]
      .from("TodoList")
      .select("id,position")
      .like("name", "isolation-%")
      .limit(1),
    "Find own test task",
  )
)[0];
assert.ok(task);
const other = (
  await checked(
    clients[1]
      .from("TodoList")
      .select("id")
      .like("name", "isolation-%")
      .limit(1),
    "Find foreign test task",
  )
)[0];
assert.ok(other);
const arrange = await clients[0].rpc("reorder_tasks", {
  task_ids: [String(task.id), String(other.id)],
});
assert.ok(arrange.error, "Forged reorder must be rejected atomically");
assert.equal(
  (
    await checked(
      clients[0].from("TodoList").select("position").eq("id", task.id).single(),
      "Verify unchanged order",
    )
  ).position,
  task.position,
);
for (const client of clients) await client.auth.signOut({ scope: "local" });
console.log(
  "PASS: live staging rejects early/forged focus completion, duplicate active sessions, overlong tasks, blank lists and cross-user reorder; the running deadline and prior records remain unchanged.",
);
