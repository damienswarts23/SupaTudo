import fs from "node:fs/promises";
import assert from "node:assert/strict";
import { createClient } from "@supabase/supabase-js";
async function envFile(path) {
  const text = await fs.readFile(path, "utf8");
  return Object.fromEntries(
    text
      .split(/\r?\n/)
      .map((l) => l.match(/^([A-Z_0-9]+)=(.*)$/))
      .filter(Boolean)
      .map((m) => [m[1], m[2].trim().replace(/^["']|["']$/g, "")]),
  );
}
const config = await envFile(".env.local"),
  test = await envFile(".env.staging-test.local");
assert.equal(
  config.VITE_SUPABASE_ENVIRONMENT,
  "staging",
  "Explicit staging environment required",
);
assert.ok(
  test.SUPATUDO_STAGING_REF,
  "Set the verified staging project reference locally first",
);
const url = `https://${test.SUPATUDO_STAGING_REF}.supabase.co`;
assert.equal(
  config.VITE_SUPABASE_URL,
  url,
  "The app must point to the expected staging project",
);
let original = {};
try {
  original = await envFile(".env");
} catch {
  /* Original config may not exist. */
}
assert.notEqual(
  url,
  original.VITE_SUPABASE_URL,
  "Refusing to use the original project",
);
const key = config.VITE_SUPABASE_PUBLISHABLE_KEY;
assert.ok(key?.startsWith("sb_publishable_"), "Use a staging publishable key");
if (process.argv[2] !== "verify")
  throw new Error(
    "Register through the app and confirm both emails first. Then run: node scripts/staging-check.mjs verify",
  );
const clients = [0, 1].map(() =>
  createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  }),
);
const users = [],
  tokens = [];
for (let i = 0; i < 2; i++) {
  const { data, error } = await clients[i].auth.signInWithPassword({
    email: test[`TEST_EMAIL_${i + 1}`],
    password: test[`TEST_PASSWORD_${i + 1}`],
  });
  assert.ok(
    !error,
    `Test account ${i + 1} must be registered and email-verified before API tests`,
  );
  assert.ok(
    data.user.email_confirmed_at,
    `Test account ${i + 1} email confirmation required`,
  );
  users.push(data.user.id);
  tokens.push(data.session.access_token);
  const bootstrap = await clients[i].rpc("bootstrap_workspace");
  assert.ok(!bootstrap.error, "Workspace bootstrap failed");
}
assert.notEqual(
  users[0],
  users[1],
  "The two accounts must have distinct UUIDs",
);
async function check(query, label) {
  const { data, error } = await query;
  assert.ok(!error, label);
  return data;
}
const tag = `isolation-${Date.now()}`;
const lists = [],
  tasks = [];
for (let i = 0; i < 2; i++) {
  lists.push(
    await check(
      clients[i]
        .from("task_lists")
        .insert({ user_id: users[i], name: tag })
        .select()
        .single(),
      "Create staging test list",
    ),
  );
  tasks.push(
    await check(
      clients[i]
        .from("TodoList")
        .insert({
          user_id: users[i],
          name: `${tag}-${i}`,
          list_id: lists[i].id,
          task_date: "2099-01-01",
          isCompleted: false,
        })
        .select()
        .single(),
      "Create staging test task",
    ),
  );
}
let reflectionDate = "2099-01-01";
for (let n = 1; n < 365; n++) {
  const d = new Date(Date.UTC(2099, 0, n));
  reflectionDate = d.toISOString().slice(0, 10);
  const existing = await Promise.all(
    clients.map((c) =>
      check(
        c.from("reflections").select("date").eq("date", reflectionDate),
        "Check unused reflection date",
      ),
    ),
  );
  if (existing.every((rows) => !rows.length)) break;
  if (n === 364) throw new Error("No unused test reflection date");
}
for (let i = 0; i < 2; i++)
  await check(
    clients[i]
      .from("reflections")
      .insert({ user_id: users[i], date: reflectionDate, content: tag }),
    "Create reflection fixture",
  );
async function direct(actor, table, filter, method = "GET", body) {
  const response = await fetch(`${url}/rest/v1/${table}?${filter}`, {
    method,
    headers: {
      apikey: key,
      ...(actor === null ? {} : { Authorization: `Bearer ${tokens[actor]}` }),
      Prefer: "return=representation",
      "Content-Type": "application/json",
    },
    ...(body ? { body: JSON.stringify(body) } : {}),
  });
  return { status: response.status, data: await response.json() };
}
for (let actor = 0; actor < 2; actor++) {
  const target = 1 - actor;
  const fixtures = [
    ["TodoList", `id=eq.${tasks[target].id}`, { name: "Forbidden" }],
    ["task_lists", `id=eq.${lists[target].id}`, { name: "Forbidden" }],
    ["profiles", `user_id=eq.${users[target]}`, { display_name: "Forbidden" }],
    [
      "reflections",
      `user_id=eq.${users[target]}&date=eq.${reflectionDate}`,
      { content: "Forbidden" },
    ],
  ];
  for (const [table, filter, payload] of fixtures) {
    assert.deepEqual(
      (await direct(actor, table, filter)).data,
      [],
      `Cross-user ${table} read must be empty`,
    );
    const update = await direct(actor, table, filter, "PATCH", payload);
    assert.ok(
      update.status === 403 ||
        (Array.isArray(update.data) && !update.data.length),
      `Cross-user ${table} update denied`,
    );
    const del = await direct(actor, table, filter, "DELETE");
    assert.ok(
      del.status === 403 || (Array.isArray(del.data) && !del.data.length),
      `Cross-user ${table} deletion denied`,
    );
  }
  const forged = await clients[actor]
    .from("TodoList")
    .insert({ user_id: users[target], name: "Forbidden" });
  assert.ok(forged.error, "Forged task ownership denied");
  const listForgery = await clients[actor]
    .from("TodoList")
    .update({ list_id: lists[target].id })
    .eq("id", tasks[actor].id);
  assert.ok(listForgery.error, "Foreign list assignment denied");
  const owned = await check(
    clients[actor]
      .from("TodoList")
      .select("*")
      .eq("id", tasks[actor].id)
      .single(),
    "Own task remains readable",
  );
  assert.equal(owned.name, `${tag}-${actor}`);
  await check(
    clients[actor]
      .from("TodoList")
      .update({ isCompleted: true, deleted_at: new Date().toISOString() })
      .eq("id", tasks[actor].id)
      .select()
      .single(),
    "Own completion and soft deletion",
  );
  await check(
    clients[actor]
      .from("TodoList")
      .update({ isCompleted: false, deleted_at: null })
      .eq("id", tasks[actor].id)
      .select()
      .single(),
    "Own task restoration",
  );
}
for (const table of [
  "TodoList",
  "task_lists",
  "profiles",
  "reflections",
  "focus_sessions",
  "day_focus",
]) {
  const anon = await direct(null, table, "select=*");
  assert.ok(
    [401, 403].includes(anon.status),
    `Anonymous ${table} access denied`,
  );
}
for (let i = 0; i < 2; i++) {
  let active = await check(
    clients[i]
      .from("focus_sessions")
      .select("*")
      .in("status", ["running", "paused"]),
    "Read own focus state",
  );
  if (!active.length) {
    const data = await check(
      clients[i].rpc("focus_action", { action: "start", task: tasks[i].id }),
      "Start persisted focus session",
    );
    active = Array.isArray(data) ? data : [data];
    await check(
      clients[i].rpc("focus_action", {
        action: "pause",
        session_uuid: active[0].id,
      }),
      "Pause persisted focus session",
    );
  }
  assert.deepEqual(
    (await direct(1 - i, "focus_sessions", `id=eq.${active[0].id}`)).data,
    [],
    "Foreign focus sessions are private",
  );
  const attempt = await clients[1 - i].rpc("focus_action", {
    action: "reset",
    session_uuid: active[0].id,
  });
  assert.ok(attempt.error, "Foreign focus controls are denied");
}
const guardedDeletion = await fetch(url + "/functions/v1/delete-account", {
  method: "POST",
  headers: {
    apikey: key,
    Authorization: "Bearer " + tokens[0],
    origin: "http://localhost:5173",
    "content-type": "application/json",
  },
  body: JSON.stringify({ confirmation: "NOT_DELETE" }),
});
assert.equal(
  guardedDeletion.status,
  400,
  "A valid authenticated deletion request must reach its explicit confirmation guard without deleting anything",
);
console.log(
  "PASS: two verified accounts have distinct UUIDs; direct cross-user and anonymous API access is denied.",
);
console.log(
  "Only dedicated staging fixtures were created. No original-project data was contacted. Browser/email/timer-duration checks still require the documented browser pass.",
);
for (const client of clients) await client.auth.signOut({ scope: "local" });
