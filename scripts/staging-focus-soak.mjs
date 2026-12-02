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
assert.equal(config.VITE_SUPABASE_ENVIRONMENT, "staging");
assert.equal(
  config.VITE_SUPABASE_URL,
  "https://xoyavflmiqfdclqbrxox.supabase.co",
);
const make = () =>
  createClient(config.VITE_SUPABASE_URL, config.VITE_SUPABASE_PUBLISHABLE_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
async function checked(query, label) {
  const { data, error } = await query;
  if (error) throw new Error(label + " failed (" + error.code + ")");
  return data;
}
const login = (client) =>
  checked(
    client.auth.signInWithPassword({
      email: test.TEST_EMAIL_1,
      password: test.TEST_PASSWORD_1,
    }),
    "Verified test account login",
  );
const client = make();
await login(client);
const current = await checked(
  client.from("focus_sessions").select("*").in("status", ["running", "paused"]),
  "Read active test session",
);
assert.equal(current.length, 1);
assert.equal(
  current[0].status,
  "paused",
  "Never interrupt an already running session",
);
const task = await checked(
  client.from("TodoList").select("name").eq("id", current[0].task_id).single(),
  "Identify test-only task",
);
assert.ok(
  task.name.startsWith("isolation-"),
  "Only touch an isolation-test fixture",
);
const normalize = (data) => (Array.isArray(data) ? data[0] : data);
await checked(
  client.rpc("focus_action", { action: "reset", session_uuid: current[0].id }),
  "Reset test session",
);
const session = normalize(
  await checked(
    client.rpc("focus_action", {
      action: "resume",
      session_uuid: current[0].id,
    }),
    "Resume test timer",
  ),
);
assert.equal(session.status, "running");
assert.ok(Date.parse(session.ends_at) - Date.now() > 1490000);
await checked(
  client.auth.signOut({ scope: "local" }),
  "Disconnect original client",
);
console.log(
  "25-minute focus soak started. Original client disconnected; no clock changes or privileged writes.",
);
const state = {
  id: session.id,
  ends_at: session.ends_at,
  started_at: new Date().toISOString(),
  status: "running",
};
await fs.writeFile(
  ".reference/focus-soak.json",
  JSON.stringify(state, null, 2),
);
while (Date.now() < Date.parse(session.ends_at) + 1000) {
  await new Promise((resolve) =>
    setTimeout(
      resolve,
      Math.min(
        45000,
        Math.max(1, Date.parse(session.ends_at) + 1000 - Date.now()),
      ),
    ),
  );
  console.log(
    "Focus soak: " +
      Math.max(
        0,
        Math.ceil((Date.parse(session.ends_at) - Date.now()) / 60000),
      ) +
      " minute(s) until server deadline.",
  );
}
const fresh = make();
await login(fresh);
const before = await checked(
  fresh.from("focus_sessions").select("*").eq("id", session.id).single(),
  "Restore focus with fresh client",
);
assert.equal(before.ends_at, session.ends_at);
assert.equal(before.status, "running");
const complete = normalize(
  await checked(
    fresh.rpc("focus_action", { action: "complete", session_uuid: session.id }),
    "Complete after real server deadline",
  ),
);
assert.equal(complete.status, "completed");
assert.equal(complete.remaining_seconds, 0);
assert.ok(complete.completed_at);
const repeated = normalize(
  await checked(
    fresh.rpc("focus_action", { action: "complete", session_uuid: session.id }),
    "Retry completion idempotently",
  ),
);
assert.equal(repeated.id, session.id);
assert.equal(repeated.completed_at, complete.completed_at);
await checked(fresh.auth.signOut({ scope: "local" }), "Close fresh client");
state.status = "passed";
state.completed_at = complete.completed_at;
await fs.writeFile(
  ".reference/focus-soak.json",
  JSON.stringify(state, null, 2),
);
console.log(
  "PASS: full 25-minute real-time deadline survived a disconnected client; a fresh login restored it and recorded one idempotent completed focus session.",
);
