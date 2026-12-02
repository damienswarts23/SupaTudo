import { useEffect, useRef, useState } from "react";
import supabase, { configured } from "./supabase-client";
import Auth from "./components/Auth";
import Landing from "./components/Landing";
import Icon from "./components/Icon";
import TaskEditor from "./components/TaskEditor";
import Review from "./components/Review";
import Focus from "./components/Focus";
import Lists from "./components/Lists";
import Settings from "./components/Settings";
import useWorkspace from "./hooks/useWorkspace";
import useDraft, { clearDrafts } from "./hooks/useDraft";
import useRequestId from "./hooks/useRequestId";
import {
  addDays,
  asDate,
  dateKey,
  monday,
  pretty,
  remainingSeconds,
} from "./lib/dates";
import {
  result,
  saveTask,
  saveList,
  removeList,
  saveProfile,
  saveReflection,
  timerAction,
} from "./lib/workspace";
import { WorkspaceError } from "./lib/ui-context";
import { initializeAuth } from "./lib/auth-callback";
import "./App.css";

function QuickAdd({ userId, context, remember, busy, onAdd }) {
  const request = useRequestId(userId, `quick.${context}`, remember);
  const [name, setName, clear] = useDraft(
    userId,
    `quick.${context}`,
    "",
    remember,
  );
  return (
    <form
      className="task-add"
      onSubmit={async (e) => {
        e.preventDefault();
        if (name.trim() && (await onAdd(name.trim(), request.get()))) {
          clear();
          request.clear();
        }
      }}
    >
      <Icon name="plus" />
      <input
        placeholder="Add a task…"
        aria-label="New task"
        value={name}
        onChange={(e) => setName(e.target.value)}
        maxLength={200}
        required
      />
      <button disabled={busy}>Add</button>
    </form>
  );
}
function Workspace({ user }) {
  const store = useWorkspace(user.id),
    { data, error, busy, refreshing, savedAt, refresh, run } = store;
  const [today, setToday] = useState(dateKey),
    [selected, setSelected] = useState(dateKey),
    [view, setView] = useState("Today");
  const [filter, setFilter] = useState("all"),
    [query, setQuery] = useState(""),
    [searchOpen, setSearchOpen] = useState(false),
    [weekOffset, setWeekOffset] = useState(0),
    [menu, setMenu] = useState(false);
  const [modal, setModal] = useState(null),
    [editing, setEditing] = useState(null),
    [toast, setToast] = useState(null),
    [undo, setUndo] = useState(null);
  const attemptedFocus = useRef(null),
    searchRef = useRef(null);
  const tasks = data?.tasks || [],
    lists = data?.lists || [],
    sessions = data?.sessions || [];
  const active = sessions.find(
    (s) => s.status === "running" || s.status === "paused",
  );
  const list = lists.find((l) => l.id === view),
    viewName = list?.name || view;
  const remember = data?.profile.remember_drafts ?? true;
  useEffect(() => {
    const timer = setInterval(() => {
      const next = dateKey();
      if (next !== today) {
        setToday(next);
        setSelected((old) => (old === today ? next : old));
      }
    }, 60000);
    return () => clearInterval(timer);
  }, [today]);
  useEffect(() => {
    document.documentElement.dataset.reduceMotion = String(
      !!data?.profile.reduce_motion,
    );
    return () => {
      delete document.documentElement.dataset.reduceMotion;
    };
  }, [data?.profile.reduce_motion]);
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => {
      setToast(null);
      setUndo(null);
    }, 7000);
    return () => clearTimeout(timer);
  }, [toast]);
  useEffect(() => {
    if (searchOpen) searchRef.current?.focus();
  }, [searchOpen]);
  function notify(message, undoAction = null) {
    setToast({ message });
    setUndo(undoAction);
  }
  function navigate(next) {
    setView(next);
    setFilter("all");
    setQuery("");
    setMenu(false);
  }
  function inView(t) {
    return view === "Today"
      ? t.task_date === selected
      : view === "All tasks"
        ? true
        : view === "Upcoming"
          ? t.task_date > today && !t.isCompleted
          : view === "Completed"
            ? t.isCompleted
            : t.list_id === view;
  }
  const base = tasks.filter(inView),
    done = base.filter((t) => t.isCompleted).length;
  const rows = base
    .filter(
      (t) =>
        (filter === "all" || (filter === "done") === !!t.isCompleted) &&
        t.name.toLowerCase().includes(query.toLowerCase()),
    )
    .sort(
      (a, b) =>
        Number(a.isCompleted) - Number(b.isCompleted) ||
        (view === "Completed"
          ? Date.parse(b.completed_at || b.created_at) -
            Date.parse(a.completed_at || a.created_at)
          : a.id - b.id),
    );
  const start = addDays(monday(today), weekOffset * 7),
    days = Array.from({ length: 7 }, (_, i) => addDays(start, i));
  const newDate = view === "Upcoming" ? addDays(today, 1) : selected;
  const defaultList =
    list?.id || lists.find((l) => l.name === "Personal")?.id || "";
  async function patch(task, values, showUndo = true) {
    const ok = await run(
      () => saveTask(user.id, task.id, values),
      (old, saved) => ({
        ...old,
        tasks: saved.deleted_at
          ? old.tasks.filter((t) => t.id !== saved.id)
          : old.tasks.some((t) => t.id === saved.id)
            ? old.tasks.map((t) => (t.id === saved.id ? saved : t))
            : [...old.tasks, saved],
      }),
    );
    if (ok && showUndo) {
      notify(values.deleted_at ? "Task deleted" : "Task updated", {
        task,
        values: Object.fromEntries(
          Object.keys(values).map((k) => [k, task[k] ?? null]),
        ),
      });
    }
    return ok;
  }
  async function save(task, values) {
    if (task) return patch(task, values);
    const ok = await run(
      () =>
        saveTask(user.id, null, {
          ...values,
          isCompleted: false,
          position: Date.now(),
        }),
      (old, saved) => ({
        ...old,
        tasks: old.tasks.some((t) => t.id === saved.id)
          ? old.tasks.map((t) => (t.id === saved.id ? saved : t))
          : [...old.tasks, saved],
      }),
    );
    if (ok) notify("Task added");
    return ok;
  }
  async function focusAction(action, id, taskId) {
    const ok = await run(
      () => timerAction(action, id, taskId),
      (old, saved) => ({
        ...old,
        sessions: old.sessions.some((s) => s.id === saved.id)
          ? old.sessions.map((s) => (s.id === saved.id ? saved : s))
          : [...old.sessions, saved],
      }),
    );
    if (ok && action === "complete") notify("Focus session complete");
    return ok;
  }
  // Server deadlines keep the timer correct even while its dialog is closed.
  useEffect(() => {
    const check = () => {
      if (active?.status !== "running" || busy) return;
      const key = `${active.id}:${active.ends_at}`;
      if (
        remainingSeconds(active, Date.now() + (data?.clockOffset || 0)) === 0 &&
        (attemptedFocus.current?.key !== key ||
          Date.now() - attemptedFocus.current.time >= 30000)
      ) {
        attemptedFocus.current = { key, time: Date.now() };
        focusAction("complete", active.id);
      }
    };
    const timer = setInterval(check, 1000);
    return () => clearInterval(timer);
  });
  async function logout() {
    const { error } = await supabase.auth.signOut();
    if (error) store.setError(error.message);
    else clearDrafts(user.id);
  }
  async function reschedule() {
    const ok = await run(
      () =>
        result(
          supabase
            .from("TodoList")
            .update({ task_date: today })
            .eq("user_id", user.id)
            .eq("task_date", selected)
            .eq("isCompleted", false)
            .is("deleted_at", null)
            .select(),
        ),
      (old, saved) => ({
        ...old,
        tasks: old.tasks.map((t) => saved.find((s) => s.id === t.id) || t),
      }),
    );
    if (ok) notify("Unfinished tasks moved to today");
  }
  const hour = new Date().getHours();
  return (
    <WorkspaceError.Provider value={error}>
      <div className="shell">
        <aside
          className={`sidebar${menu ? " open" : ""}`}
          aria-label="Workspace navigation"
        >
          <div className="wordmark">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path
                d="M4 7.5 8.5 12 4 16.5M12 7.5l4.5 4.5L12 16.5"
                strokeWidth="2.5"
              />
            </svg>
            SupaTudo.
          </div>
          <p className="nav-label">Workspace</p>
          <nav className="nav">
            {[
              ["Today", "today"],
              ["All tasks", "inbox"],
              ["Upcoming", "calendar"],
              ["Completed", "done"],
            ].map(([name, icon]) => {
              const count = tasks.filter(
                (t) =>
                  !t.isCompleted &&
                  (name === "Today"
                    ? t.task_date === selected
                    : name === "Upcoming"
                      ? t.task_date > today
                      : true),
              ).length;
              return (
                <button
                  key={name}
                  className={view === name ? "active" : ""}
                  aria-current={view === name ? "page" : undefined}
                  onClick={() => navigate(name)}
                >
                  <Icon name={icon} />
                  <span>{name}</span>
                  {name !== "Completed" && count > 0 && (
                    <span className="count">{count}</span>
                  )}
                </button>
              );
            })}
          </nav>
          <hr className="side-divider" />
          <div className="list-heading">
            <p className="nav-label">Your lists</p>
            <button
              className="icon-btn"
              aria-label="Manage lists"
              disabled={!data}
              onClick={() => setModal("lists")}
            >
              <Icon name="plus" />
            </button>
          </div>
          <nav className="nav" aria-label="Your lists">
            {lists.map((l) => (
              <button
                className={view === l.id ? "active" : ""}
                aria-current={view === l.id ? "page" : undefined}
                key={l.id}
                onClick={() => navigate(l.id)}
              >
                <Icon name="list" />
                <span>{l.name}</span>
                {tasks.filter((t) => t.list_id === l.id && !t.isCompleted)
                  .length > 0 && (
                  <span className="count">
                    {
                      tasks.filter((t) => t.list_id === l.id && !t.isCompleted)
                        .length
                    }
                  </span>
                )}
              </button>
            ))}
          </nav>
          <div className="side-bottom">
            <button
              disabled={!data}
              onClick={() => {
                setMenu(false);
                setModal("review");
              }}
            >
              <Icon name="moon" />
              Daily review
            </button>
            <button
              className="local-note account-trigger"
              disabled={!data}
              onClick={() => {
                setMenu(false);
                setModal("settings");
              }}
              aria-label="Account settings"
            >
              <span className="avatar">
                {(data?.profile.display_name || user.email || "S")
                  .slice(0, 1)
                  .toUpperCase()}
              </span>
              <span>
                {data?.profile.display_name || "Personal workspace"}
                <br />
                <span>
                  {error
                    ? "Connection needs attention"
                    : refreshing
                      ? "Syncing…"
                      : savedAt
                        ? "Saved to your account"
                        : "Loading workspace…"}
                </span>
              </span>
            </button>
          </div>
        </aside>
        {menu && (
          <button
            className="sidebar-backdrop mobile-only"
            aria-label="Close menu"
            onClick={() => setMenu(false)}
          />
        )}
        <main className="workspace">
          <header className="topbar">
            <div className="crumb">
              <button
                className="icon-btn mobile-only"
                aria-label="Menu"
                aria-expanded={menu}
                onClick={() => setMenu(!menu)}
              >
                <Icon name="menu" />
              </button>
              <span>Workspace</span>
              <Icon name="chevron" />
              <span>{viewName}</span>
            </div>
            <div className="top-actions">
              <button
                className="icon-btn"
                aria-label="Search tasks"
                aria-expanded={searchOpen}
                onClick={() => {
                  setSearchOpen(!searchOpen);
                  if (searchOpen) setQuery("");
                }}
              >
                <Icon name="search" />
              </button>
              <button
                className="small-btn"
                disabled={!data || busy}
                onClick={() => {
                  setEditing(null);
                  setModal("task");
                }}
              >
                <Icon name="plus" />
                New task
              </button>
            </div>
          </header>
          <section className="page">
            {error && (
              <div className="error-banner" role="alert">
                <span>{error}</span>
                <button
                  className="secondary"
                  disabled={busy || refreshing}
                  onClick={refresh}
                >
                  Retry sync
                </button>
              </div>
            )}
            <div className="greeting">
              <p className="eyebrow">
                {view === "Today" ? "Your personal workspace" : "SupaTudo"}
              </p>
              <h1>
                {view === "Today"
                  ? selected === today
                    ? `Good ${hour < 12 ? "morning" : hour < 18 ? "afternoon" : "evening"}.`
                    : `${asDate(selected).toLocaleDateString("en", { weekday: "long" })}.`
                  : viewName}
              </h1>
              <p className="date">
                {view === "Today"
                  ? pretty(selected)
                  : "Your personal workspace"}
              </p>
            </div>
            {view === "Today" && (
              <>
                <div className="week">
                  <button
                    className="icon-btn"
                    aria-label="Previous week"
                    onClick={() => setWeekOffset(weekOffset - 1)}
                  >
                    <Icon name="left" />
                  </button>
                  <div className="week-days">
                    {days.map((d) => (
                      <button
                        className={`day${d === selected ? " selected" : ""}${tasks.some((t) => t.task_date === d) ? " has-task" : ""}`}
                        key={d}
                        aria-label={pretty(d)}
                        aria-pressed={d === selected}
                        onClick={() => {
                          setSelected(d);
                          navigate("Today");
                        }}
                      >
                        <span>
                          {asDate(d).toLocaleDateString("en", {
                            weekday: "short",
                          })}
                        </span>
                        <strong>{asDate(d).getDate()}</strong>
                        <span className="dot" />
                      </button>
                    ))}
                  </div>
                  <button
                    className="icon-btn"
                    aria-label="Next week"
                    onClick={() => setWeekOffset(weekOffset + 1)}
                  >
                    <Icon name="right" />
                  </button>
                </div>
                <div className="rituals">
                  <button
                    className="ritual black"
                    disabled={!data}
                    onClick={() => setModal("focus")}
                  >
                    <div>
                      <h2>Make time to focus.</h2>
                      <p>One task at a time.</p>
                    </div>
                    <span className="ritual-link">
                      {active ? "Continue session" : "Start a session"}
                      <Icon name="right" />
                    </span>
                    <span className="ritual-art">
                      <Icon name="sun" />
                    </span>
                  </button>
                  <button
                    className="ritual"
                    disabled={!data}
                    onClick={() => setModal("review")}
                  >
                    <div>
                      <h2>Reflect on your day.</h2>
                      <p>See what you accomplished.</p>
                    </div>
                    <span className="ritual-link">
                      Daily review
                      <Icon name="right" />
                    </span>
                    <span className="ritual-art">
                      <Icon name="moon-art" />
                    </span>
                  </button>
                </div>
              </>
            )}
            <div className="section-head">
              <div>
                <h2>
                  {view === "Today"
                    ? selected === today
                      ? "Today's tasks"
                      : "Tasks for this day"
                    : viewName}
                </h2>
                <p className="sub">
                  {base.length - done}{" "}
                  {base.length - done === 1 ? "task" : "tasks"} left to do
                </p>
              </div>
              <div className="tabs" aria-label="Task filter">
                {[
                  ["all", "All"],
                  ["open", "To do"],
                  ["done", "Done"],
                ].map(([id, label]) => (
                  <button
                    key={id}
                    className={filter === id ? "active" : ""}
                    aria-pressed={filter === id}
                    onClick={() => setFilter(id)}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
            {view === "Today" &&
              selected < today &&
              base.some((t) => !t.isCompleted) && (
                <button
                  className="small-btn reschedule"
                  disabled={busy}
                  onClick={reschedule}
                >
                  Move unfinished tasks to today
                </button>
              )}
            {searchOpen && (
              <div className="search-panel">
                <input
                  ref={searchRef}
                  type="search"
                  placeholder="Search tasks…"
                  aria-label="Search tasks"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                />
              </div>
            )}
            <div className="task-paper">
              <div>
                {!data ? (
                  <div className="empty" role="status">
                    {error
                      ? "Your workspace could not be loaded. Retry sync to continue."
                      : "Loading your workspace…"}
                  </div>
                ) : !rows.length ? (
                  <div className="empty">
                    {query ? "No matching tasks." : "Nothing here yet."}
                  </div>
                ) : (
                  rows.map((t) => (
                    <div
                      key={t.id}
                      className={`task${t.isCompleted ? " done" : ""}`}
                    >
                      <button
                        className="check"
                        disabled={busy}
                        aria-label={`${t.isCompleted ? "Undo" : "Complete"} ${t.name}`}
                        aria-pressed={!!t.isCompleted}
                        onClick={() =>
                          patch(t, { isCompleted: !t.isCompleted })
                        }
                      >
                        {t.isCompleted && <Icon name="check" />}
                      </button>
                      <button
                        className="task-name"
                        onClick={() => {
                          setEditing(t);
                          setModal("task");
                        }}
                      >
                        {t.name}
                      </button>
                      <span className="task-meta">
                        {view === "Today"
                          ? lists.find((l) => l.id === t.list_id)?.name ||
                            "No list"
                          : pretty(t.task_date)}
                      </span>
                      <button
                        className="icon-btn"
                        aria-label={`Edit ${t.name}`}
                        onClick={() => {
                          setEditing(t);
                          setModal("task");
                        }}
                      >
                        <Icon name="edit" />
                      </button>
                      <button
                        className="icon-btn"
                        disabled={busy}
                        aria-label={`Delete ${t.name}`}
                        onClick={() =>
                          patch(t, { deleted_at: new Date().toISOString() })
                        }
                      >
                        <Icon name="trash" />
                      </button>
                    </div>
                  ))
                )}
              </div>
              {data && view !== "Completed" && (
                <QuickAdd
                  key={`${selected}.${view}`}
                  userId={user.id}
                  context={`${selected}.${view}`}
                  remember={remember}
                  busy={busy}
                  onAdd={(name, requestId) =>
                    save(null, {
                      name,
                      task_date: newDate,
                      request_id: requestId,
                      list_id: defaultList || null,
                    })
                  }
                />
              )}
            </div>
            <div className="completion">
              <div className="progress">
                <span
                  style={{
                    width: `${base.length ? (done / base.length) * 100 : 0}%`,
                  }}
                />
              </div>
              <span>
                {done} of {base.length} completed
              </span>
            </div>
            <div className="foot">A little progress every day.</div>
          </section>
        </main>
        {modal === "task" && data && (
          <TaskEditor
            task={editing}
            date={newDate}
            listId={defaultList}
            lists={lists}
            userId={user.id}
            remember={remember}
            busy={busy}
            onSave={save}
            onClose={() => setModal(null)}
          />
        )}
        {modal === "review" && data && (
          <Review
            date={selected}
            tasks={tasks}
            reflections={data.reflections}
            userId={user.id}
            remember={remember}
            busy={busy}
            onClose={() => setModal(null)}
            onSave={(date, content) =>
              run(
                () => saveReflection(user.id, date, content),
                (old, saved) => ({
                  ...old,
                  reflections: [
                    ...old.reflections.filter((r) => r.date !== date),
                    saved,
                  ],
                }),
              ).then((ok) => {
                if (ok) notify("Reflection saved");
                return ok;
              })
            }
          />
        )}
        {modal === "focus" && data && (
          <Focus
            active={active}
            sessions={sessions}
            tasks={tasks}
            clockOffset={data.clockOffset}
            busy={busy}
            onAction={focusAction}
            onClose={() => setModal(null)}
          />
        )}
        {modal === "lists" && data && (
          <Lists
            lists={lists}
            busy={busy}
            onClose={() => setModal(null)}
            onSave={(id, name) =>
              run(
                () => saveList(user.id, id, name),
                (old, saved) => ({
                  ...old,
                  lists: [...old.lists.filter((l) => l.id !== saved.id), saved],
                }),
              )
            }
            onDelete={(id) =>
              run(
                () => removeList(id),
                (old) => ({
                  ...old,
                  lists: old.lists.filter((l) => l.id !== id),
                  tasks: old.tasks.map((t) =>
                    t.list_id === id ? { ...t, list_id: null } : t,
                  ),
                }),
              ).then((ok) => {
                if (ok && view === id) navigate("All tasks");
                return ok;
              })
            }
          />
        )}
        {modal === "settings" && data && (
          <Settings
            user={user}
            data={data}
            busy={busy}
            onClose={() => setModal(null)}
            onLogout={logout}
            onSave={(values) =>
              run(
                () => saveProfile(user.id, values),
                (old, profile) => ({ ...old, profile }),
              )
            }
          />
        )}
        {toast && (
          <div className="toast" role="status">
            <span>{toast.message}</span>
            {undo && (
              <button
                disabled={busy}
                onClick={async () => {
                  if (await patch(undo.task, undo.values, false)) {
                    setToast(null);
                    setUndo(null);
                  }
                }}
              >
                Undo
              </button>
            )}
            <button
              aria-label="Dismiss notification"
              onClick={() => {
                setToast(null);
                setUndo(null);
              }}
            >
              ×
            </button>
          </div>
        )}
      </div>
    </WorkspaceError.Provider>
  );
}
export default function App() {
  const [session, setSession] = useState(null),
    [ready, setReady] = useState(!configured),
    [recovery, setRecovery] = useState(
      () =>
        new URLSearchParams(window.location.search).get("auth") === "reset" ||
        sessionStorage.getItem("supatudo.recovery") === "true",
    ),
    [authError, setAuthError] = useState("");
  useEffect(() => {
    if (!supabase) return;
    let alive = true;
    let bootstrapping = true;
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, value) => {
      // initializeAuth owns initial state and callback errors. A delayed SDK
      // INITIAL_SESSION must not clear those errors after URL cleanup.
      if (!alive || bootstrapping || event === "INITIAL_SESSION") return;
      setAuthError("");
      setSession(value);
      setReady(true);
      if (event === "SIGNED_IN" && new URLSearchParams(window.location.search).get("auth") === "signin") {
        const clean = new URL(window.location.href);
        clean.searchParams.delete("auth");
        window.history.replaceState(null, "", clean.pathname + clean.search + clean.hash);
      }
      if (event === "PASSWORD_RECOVERY") {
        setRecovery(true);
        sessionStorage.setItem("supatudo.recovery", "true");
      }
      if (event === "SIGNED_OUT") {
        setRecovery(false);
        sessionStorage.removeItem("supatudo.recovery");
      }
    });
    initializeAuth(supabase, window.location.href).then((result) => {
      if (!alive) return;
      bootstrapping = false;
      if (result.callback)
        window.history.replaceState(null, "", result.cleanPath);
      setSession(result.session);
      setAuthError(result.error);
      if (result.recovery) {
        setRecovery(true);
        sessionStorage.setItem("supatudo.recovery", "true");
      } else if (!result.session || result.callback) {
        setRecovery(false);
        sessionStorage.removeItem("supatudo.recovery");
      }
      setReady(true);
    });
    return () => {
      alive = false;
      subscription.unsubscribe();
    };
  }, []);
  if (!ready)
    return (
      <main className="auth-shell">
        <p role="status">Opening your workspace…</p>
      </main>
    );
  return (
    <>
      {authError && (
        <div className="error-banner" role="alert">
          {authError}
        </div>
      )}
      {session && !recovery ? (
        <Workspace key={session.user.id} user={session.user} />
      ) : recovery || authError || new URLSearchParams(window.location.search).has("auth") ? (
        <Auth
          key={recovery ? "recovery" : "signin"}
          recovery={recovery}
          onRecovered={() => {
            setRecovery(false);
            sessionStorage.removeItem("supatudo.recovery");
            window.history.replaceState(null, "", "/");
          }}
        />
      ) : (
        <Landing />
      )}
    </>
  );
}
