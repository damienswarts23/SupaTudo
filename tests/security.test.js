import { afterAll, beforeAll, expect, it } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import { readFile } from "node:fs/promises";
let db;
const alice = "11111111-1111-4111-8111-111111111111",
  bob = "22222222-2222-4222-8222-222222222222";
async function asUser(id) {
  await db.exec(
    `reset role; set role authenticated; select set_config('request.jwt.claim.sub','${id}',false);`,
  );
}
beforeAll(async () => {
  db = new PGlite();
  await db.exec(`create role anon;create role authenticated;create schema auth;create table auth.users(id uuid primary key);
 create function auth.uid() returns uuid language sql as $$select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid$$;
 grant usage on schema auth to authenticated,anon;grant execute on function auth.uid() to authenticated,anon;
 insert into auth.users values('${alice}'),('${bob}');`);
  await db.exec(
    await readFile("supabase/migrations/202612020000_legacy_base.sql", "utf8"),
  );
  await db.exec(
    `insert into public."TodoList"(name) values('Legacy record');alter table public."TodoList" enable row level security;create policy old_open_policy on public."TodoList" for all using(true) with check(true);`,
  );
  for (const file of [
    "202612020001_private_planner.sql",
    "202612020002_workspace.sql",
    "202612020003_task_request_identity.sql",
  ])
    await db.exec(await readFile(`supabase/migrations/${file}`, "utf8"));
}, 30000);
afterAll(async () => {
  await db?.close();
});
it("preserves the original unassigned row despite an existing open policy", async () => {
  expect(
    (await db.query('select name,user_id,"isCompleted" from public."TodoList"'))
      .rows,
  ).toEqual([{ name: "Legacy record", user_id: null, isCompleted: false }]);
  await asUser(alice);
  expect((await db.query('select * from public."TodoList"')).rows).toHaveLength(
    0,
  );
});
it("bootstraps separate profiles and lists without recreating deleted defaults", async () => {
  await asUser(alice);
  await db.exec(
    "select public.bootstrap_workspace();select public.bootstrap_workspace();",
  );
  expect(
    (await db.query("select name from public.task_lists")).rows,
  ).toHaveLength(3);
  await db.exec(
    "select public.remove_list((select id from public.task_lists where name='Other'));select public.bootstrap_workspace();",
  );
  expect(
    (await db.query("select name from public.task_lists")).rows,
  ).toHaveLength(2);
  await asUser(bob);
  await db.exec("select public.bootstrap_workspace();");
  expect(
    (await db.query("select name from public.task_lists")).rows,
  ).toHaveLength(3);
  expect((await db.query("select user_id from public.profiles")).rows).toEqual([
    { user_id: bob },
  ]);
});
it("enforces direct task API isolation, input constraints and ownership even with an old open policy", async () => {
  await asUser(alice);
  await db.exec(
    `insert into public."TodoList"(id,name,user_id) values(10,'Alice task','${alice}'),(11,'Second task','${alice}');`,
  );
  await expect(
    db.exec(
      `insert into public."TodoList"(name,user_id) values('Forged','${bob}')`,
    ),
  ).rejects.toThrow();
  await expect(
    db.exec(
      `insert into public."TodoList"(name,user_id) values('  ','${alice}')`,
    ),
  ).rejects.toThrow();
  await asUser(bob);
  await db.exec(
    `insert into public."TodoList"(id,name,user_id) values(20,'Bob task','${bob}')`,
  );
  expect((await db.query('select name from public."TodoList"')).rows).toEqual([
    { name: "Bob task" },
  ]);
  expect(
    (
      await db.query(
        "update public.\"TodoList\" set name='Intrusion' where id=10 returning id",
      )
    ).rows,
  ).toHaveLength(0);
  expect(
    (await db.query('delete from public."TodoList" where id=10 returning id'))
      .rows,
  ).toHaveLength(0);
  await expect(
    db.exec(`select public.reorder_tasks(array['10','20'])`),
  ).rejects.toThrow("Task unavailable");
  await expect(
    db.exec(`update public."TodoList" set user_id='${alice}' where id=20`),
  ).rejects.toThrow();
  await asUser(alice);
  await db.exec(`select public.reorder_tasks(array['11','10'])`);
  expect(
    (
      await db.query('select id from public."TodoList" order by position')
    ).rows.map((r) => r.id),
  ).toEqual([11, 10]);
});
it("prevents cross-user list assignment and keeps tasks when a list is removed", async () => {
  await asUser(bob);
  const foreign = (
    await db.query("select id from public.task_lists where name='Work'")
  ).rows[0].id;
  await asUser(alice);
  await expect(
    db.exec(`update public."TodoList" set list_id='${foreign}' where id=10`),
  ).rejects.toThrow();
  const own = (
    await db.query("select id from public.task_lists where name='Work'")
  ).rows[0].id;
  await db.exec(
    `update public."TodoList" set list_id='${own}' where id=10;select public.remove_list('${own}');`,
  );
  expect(
    (await db.query('select list_id from public."TodoList" where id=10')).rows,
  ).toEqual([{ list_id: null }]);
  await db.exec(`select public.remove_list('${foreign}')`);
  await asUser(bob);
  expect(
    (await db.query("select id from public.task_lists")).rows,
  ).toHaveLength(3);
});
it("stamps completion server-side and restores soft-deleted records", async () => {
  await asUser(alice);
  await db.exec(
    'update public."TodoList" set "isCompleted"=true,deleted_at=now() where id=10',
  );
  expect(
    (
      await db.query(
        'select id from public."TodoList" where deleted_at is null',
      )
    ).rows,
  ).toEqual([{ id: 11 }]);
  expect(
    (await db.query('select completed_at from public."TodoList" where id=10'))
      .rows[0].completed_at,
  ).toBeTruthy();
  await db.exec(
    'update public."TodoList" set deleted_at=null,"isCompleted"=false where id=10',
  );
  expect(
    (await db.query('select completed_at from public."TodoList" where id=10'))
      .rows[0].completed_at,
  ).toBeNull();
});
it("isolates reflections, profiles and daily focus through direct SQL requests", async () => {
  await asUser(alice);
  await db.exec(
    `insert into public.reflections values('${alice}','2026-12-02','Private reflection',now());insert into public.day_focus values('${alice}','2026-12-02','Private focus');`,
  );
  await asUser(bob);
  for (const table of ["reflections", "day_focus"]) {
    expect((await db.query(`select * from public.${table}`)).rows).toHaveLength(
      0,
    );
    expect(
      (
        await db.query(
          `delete from public.${table} where user_id='${alice}' returning user_id`,
        )
      ).rows,
    ).toHaveLength(0);
  }
  await expect(
    db.exec(
      `insert into public.reflections(user_id,date,content) values('${alice}','2026-12-03','Forged')`,
    ),
  ).rejects.toThrow();
  expect(
    (
      await db.query(
        `update public.profiles set display_name='Intrusion' where user_id='${alice}' returning user_id`,
      )
    ).rows,
  ).toHaveLength(0);
});
it("uses a server-owned persistent timer and rejects forgery and premature completion", async () => {
  await asUser(alice);
  const session = (
    await db.query("select * from public.focus_action('start',null,10);")
  ).rows[0];
  expect(session.status).toBe("running");
  expect(session.ends_at).toBeTruthy();
  await expect(
    db.exec(`select public.focus_action('complete','${session.id}')`),
  ).rejects.toThrow("Invalid timer action");
  await db.exec(`select public.focus_action('pause','${session.id}')`);
  expect(
    (await db.query("select status,ends_at from public.focus_sessions"))
      .rows[0],
  ).toEqual({ status: "paused", ends_at: null });
  await db.exec(
    `select public.focus_action('resume','${session.id}');select public.focus_action('reset','${session.id}');`,
  );
  expect(
    (
      await db.query(
        "select remaining_seconds,status from public.focus_sessions",
      )
    ).rows[0],
  ).toEqual({ remaining_seconds: 1500, status: "paused" });
  await expect(
    db.exec(`update public.focus_sessions set status='completed'`),
  ).rejects.toThrow("permission denied");
  await asUser(bob);
  expect(
    (await db.query("select * from public.focus_sessions")).rows,
  ).toHaveLength(0);
  await expect(
    db.exec(`select public.focus_action('pause','${session.id}')`),
  ).rejects.toThrow("Session unavailable");
  await expect(
    db.exec("select public.focus_action('start',null,10)"),
  ).rejects.toThrow("Task unavailable");
  await asUser(alice);
  await db.exec(`select public.focus_action('resume','${session.id}')`);
  await db.exec(
    `reset role;update public.focus_sessions set ends_at=now()-interval '1 second' where id='${session.id}';`,
  );
  await asUser(alice);
  await db.exec(
    `select public.focus_action('complete','${session.id}');select public.focus_action('complete','${session.id}');`,
  );
  expect(
    (
      await db.query(
        "select * from public.focus_sessions where status='completed'",
      )
    ).rows,
  ).toHaveLength(1);
});
it("denies anonymous access to all private records and privileged timer actions", async () => {
  await db.exec("reset role;set role anon;");
  for (const table of [
    '"TodoList"',
    "task_lists",
    "profiles",
    "reflections",
    "focus_sessions",
    "day_focus",
  ])
    await expect(db.exec(`select * from public.${table}`)).rejects.toThrow(
      "permission denied",
    );
  await expect(db.exec("select public.focus_action('start')")).rejects.toThrow(
    "permission denied",
  );
});
it("account erasure cascades only the erased UUID and preserves legacy and other-user records", async () => {
  await db.exec(`reset role;delete from auth.users where id='${alice}';`);
  expect(
    (await db.query('select name from public."TodoList" order by id')).rows,
  ).toEqual([{ name: "Legacy record" }, { name: "Bob task" }]);
  for (const table of [
    "profiles",
    "task_lists",
    "reflections",
    "focus_sessions",
    "day_focus",
  ])
    expect(
      (await db.query(`select * from public.${table} where user_id='${alice}'`))
        .rows,
    ).toHaveLength(0);
});

it("deduplicates a retry after an uncertain insert without resetting the saved task", async () => {
  await asUser(bob);
  const requestId = "33333333-3333-4333-8333-333333333333";
  await db.exec(
    `insert into public."TodoList"(name,user_id,request_id) values('Retry-safe task','${bob}','${requestId}') on conflict(user_id,request_id) do nothing;`,
  );
  await db.exec(
    `update public."TodoList" set "isCompleted"=true where user_id='${bob}' and request_id='${requestId}';`,
  );
  await db.exec(
    `insert into public."TodoList"(name,user_id,request_id) values('Retry-safe task','${bob}','${requestId}') on conflict(user_id,request_id) do nothing;`,
  );
  const rows = (
    await db.query(
      `select name,"isCompleted" from public."TodoList" where request_id='${requestId}'`,
    )
  ).rows;
  expect(rows).toEqual([{ name: "Retry-safe task", isCompleted: true }]);
});
