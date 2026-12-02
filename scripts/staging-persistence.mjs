import fs from "node:fs/promises";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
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
assert.equal(test.SUPATUDO_STAGING_REF, "xoyavflmiqfdclqbrxox");
assert.equal(
  config.VITE_SUPABASE_URL,
  "https://xoyavflmiqfdclqbrxox.supabase.co",
);
const make = () =>
  createClient(config.VITE_SUPABASE_URL, config.VITE_SUPABASE_PUBLISHABLE_KEY, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      flowType: "pkce",
      detectSessionInUrl: false,
    },
  });
async function checked(query, label) {
  const { data, error } = await query;
  if (error)
    throw new Error(`${label} failed (${error.code || "request_error"})`);
  return data;
}
async function login(client) {
  const data = await checked(
    client.auth.signInWithPassword({
      email: test.TEST_EMAIL_1,
      password: test.TEST_PASSWORD_1,
    }),
    "Verified sign-in",
  );
  assert.ok(data.user.email_confirmed_at);
  return data;
}
const first = make(),
  auth = await login(first),
  userId = auth.user.id;
const tag = `live-crud-${Date.now()}`;
const list = await checked(
  first
    .from("task_lists")
    .insert({ user_id: userId, name: tag })
    .select()
    .single(),
  "Create list",
);
const values = {
  user_id: userId,
  name: tag,
  task_date: "2099-06-01",
  list_id: list.id,
  request_id: randomUUID(),
  isCompleted: false,
};
const task = await checked(
  first
    .from("TodoList")
    .upsert(values, {
      onConflict: "user_id,request_id",
      ignoreDuplicates: true,
    })
    .select()
    .single(),
  "Create task",
);
const duplicate = await checked(
  first
    .from("TodoList")
    .upsert(values, {
      onConflict: "user_id,request_id",
      ignoreDuplicates: true,
    })
    .select()
    .maybeSingle(),
  "Retry uncertain creation",
);
assert.equal(duplicate, null);
const edited = await checked(
  first
    .from("TodoList")
    .update({ name: tag + "-edited", task_date: "2099-06-02" })
    .eq("id", task.id)
    .select()
    .single(),
  "Edit and reschedule",
);
assert.equal(edited.task_date, "2099-06-02");
const completed = await checked(
  first
    .from("TodoList")
    .update({ isCompleted: true })
    .eq("id", task.id)
    .select()
    .single(),
  "Complete task",
);
assert.ok(completed.completed_at);
const undone = await checked(
  first
    .from("TodoList")
    .update({ isCompleted: false })
    .eq("id", task.id)
    .select()
    .single(),
  "Undo completion",
);
assert.equal(undone.completed_at, null);
await checked(
  first
    .from("TodoList")
    .update({ deleted_at: new Date().toISOString() })
    .eq("id", task.id)
    .select()
    .single(),
  "Soft delete",
);
assert.equal(
  (
    await checked(
      first
        .from("TodoList")
        .select("id")
        .eq("id", task.id)
        .is("deleted_at", null),
      "Read active tasks",
    )
  ).length,
  0,
);
await checked(first.auth.signOut({ scope: "local" }), "Sign out");
assert.equal((await first.auth.getSession()).data.session, null);
const fresh = make();
await login(fresh);
const persisted = await checked(
  fresh.from("TodoList").select("*").eq("id", task.id).single(),
  "Fresh-session persistence",
);
assert.equal(persisted.name, tag + "-edited");
assert.equal(persisted.task_date, "2099-06-02");
assert.equal(persisted.list_id, list.id);
assert.ok(persisted.deleted_at);
await checked(
  fresh
    .from("TodoList")
    .update({ deleted_at: null })
    .eq("id", task.id)
    .select()
    .single(),
  "Restore deletion after fresh login",
);
await checked(
  fresh
    .from("task_lists")
    .update({ name: tag + "-renamed" })
    .eq("id", list.id)
    .select()
    .single(),
  "Rename new list",
);
await checked(
  fresh.rpc("remove_list", { list_uuid: list.id }),
  "Remove newly created test list",
);
assert.equal(
  (
    await checked(
      fresh.from("TodoList").select("list_id").eq("id", task.id).single(),
      "Preserve task on list removal",
    )
  ).list_id,
  null,
);
let day;
for (let n = 1; n <= 365; n++) {
  day = new Date(Date.UTC(2098, 0, n)).toISOString().slice(0, 10);
  if (
    !(
      await checked(
        fresh.from("reflections").select("date").eq("date", day),
        "Find unused test date",
      )
    ).length
  )
    break;
  assert.ok(n < 365);
}
await checked(
  fresh
    .from("reflections")
    .insert({ user_id: userId, date: day, content: tag }),
  "Create reflection",
);
await checked(
  fresh
    .from("reflections")
    .update({ content: tag + "-edited" })
    .eq("date", day)
    .eq("user_id", userId),
  "Edit reflection",
);
const secondDevice = make();
await login(secondDevice);
assert.equal(
  (
    await checked(
      secondDevice
        .from("reflections")
        .select("content")
        .eq("date", day)
        .single(),
      "Cross-session reflection persistence",
    )
  ).content,
  tag + "-edited",
);
const active = await checked(
  secondDevice
    .from("focus_sessions")
    .select("*")
    .in("status", ["running", "paused"]),
  "Read persisted focus state",
);
assert.ok(active.length <= 1);
if (active.length) {
  const reloaded = await checked(
    fresh.from("focus_sessions").select("*").eq("id", active[0].id).single(),
    "Independent-client focus persistence",
  );
  assert.equal(reloaded.status, active[0].status);
  assert.equal(reloaded.ends_at, active[0].ends_at);
}
const refreshed = await checked(
  secondDevice.auth.refreshSession(),
  "Session refresh",
);
assert.equal(refreshed.user.id, userId);
await checked(fresh.auth.signOut({ scope: "local" }), "Second sign-out");
await checked(secondDevice.auth.signOut({ scope: "local" }), "Final sign-out");
console.log(
  "PASS: verified login/logout/refresh; actual task create/edit/date/list/completion/undo/soft-delete/restore; insert retry deduplication; fresh-client task/reflection/focus persistence.",
);
console.log(
  "Only newly created staging list was removed; its task and test reflections were preserved. Existing and original-project records were not deleted.",
);
