import supabase from "../supabase-client";

export async function result(query) {
  const { data, error } = await query;
  if (error) throw new Error(error.message);
  return data;
}
export async function readAll(table, userId, order = "id") {
  const all = [];
  for (let offset = 0; ; offset += 500) {
    const data = await result(
      supabase
        .from(table)
        .select("*")
        .eq("user_id", userId)
        .order(order)
        .range(offset, offset + 499),
    );
    all.push(...data);
    if (data.length < 500) return all;
  }
}
export async function readWorkspace(userId) {
  const sent = Date.now();
  const serverTime = await result(supabase.rpc("server_clock"));
  const clockOffset = Date.parse(serverTime) - (sent + Date.now()) / 2;
  await result(supabase.rpc("bootstrap_workspace"));
  const [tasks, lists, reflections, sessions, profile] = await Promise.all([
    readAll("TodoList", userId),
    readAll("task_lists", userId),
    readAll("reflections", userId, "date"),
    readAll("focus_sessions", userId),
    result(
      supabase.from("profiles").select("*").eq("user_id", userId).single(),
    ),
  ]);
  return {
    tasks: tasks.filter((t) => !t.deleted_at),
    lists,
    reflections,
    sessions,
    profile,
    clockOffset,
  };
}
export const saveTask = async (userId, id, values) => {
  if (id)
    return result(
      supabase
        .from("TodoList")
        .update(values)
        .eq("user_id", userId)
        .eq("id", id)
        .select()
        .single(),
    );
  const data = await result(
    supabase
      .from("TodoList")
      .upsert(
        { ...values, user_id: userId },
        { onConflict: "user_id,request_id", ignoreDuplicates: true },
      )
      .select()
      .maybeSingle(),
  );
  if (data) return data;
  return result(
    supabase
      .from("TodoList")
      .select("*")
      .eq("user_id", userId)
      .eq("request_id", values.request_id)
      .single(),
  );
};
export const saveList = (userId, id, name) =>
  result(
    (id
      ? supabase
          .from("task_lists")
          .update({ name })
          .eq("user_id", userId)
          .eq("id", id)
      : supabase.from("task_lists").insert({ user_id: userId, name })
    )
      .select()
      .single(),
  );
export const removeList = (id) =>
  result(supabase.rpc("remove_list", { list_uuid: id }));
export const saveReflection = (userId, date, content) =>
  result(
    supabase
      .from("reflections")
      .upsert({
        user_id: userId,
        date,
        content,
        updated_at: new Date().toISOString(),
      })
      .select()
      .single(),
  );
export const saveProfile = (userId, values) =>
  result(
    supabase
      .from("profiles")
      .update(values)
      .eq("user_id", userId)
      .select()
      .single(),
  );
export const timerAction = async (action, sessionId, taskId) => {
  const data = await result(
    supabase.rpc("focus_action", {
      action,
      session_uuid: sessionId || null,
      task: taskId || null,
    }),
  );
  return Array.isArray(data) ? data[0] : data;
};
