// @vitest-environment jsdom
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { cleanup, configure, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
const backend = vi.hoisted(() => ({
  data: null,
  fail: false,
  events: null,
  user: { id: "alice", email: "alice@example.test" },
  id: 1,
}));
vi.mock("../src/supabase-client", () => ({
  configured: true,
  default: {
    auth: {
      onAuthStateChange: (fn) => {
        backend.events = fn;
        fn("INITIAL_SESSION", { user: backend.user });
        return { data: { subscription: { unsubscribe() {} } } };
      },
      getSession: async () => ({ data: { session: { user: backend.user } } }),
      signOut: async () => {
        backend.events("SIGNED_OUT", null);
        return {};
      },
    },
  },
}));
vi.mock("../src/lib/workspace", () => ({
  readWorkspace: async () => structuredClone(backend.data),
  saveTask: async (userId, id, values) => {
    if (backend.fail) {
      backend.fail = false;
      throw new Error("Network unavailable");
    }
    let row;
    if (id) {
      row = { ...backend.data.tasks.find((t) => t.id === id), ...values };
      backend.data.tasks = backend.data.tasks.map((t) =>
        t.id === id ? row : t,
      );
    } else {
      row = {
        id: backend.id++,
        user_id: userId,
        deleted_at: null,
        created_at: new Date().toISOString(),
        ...values,
      };
      backend.data.tasks.push(row);
    }
    return row;
  },
  saveReflection: async (userId, date, content) => {
    const row = { user_id: userId, date, content };
    backend.data.reflections.push(row);
    return row;
  },
  saveList: vi.fn(),
  removeList: vi.fn(),
  saveProfile: vi.fn(),
  timerAction: vi.fn(),
  result: vi.fn(),
}));
import App from "../src/App";
beforeEach(() => {
  // Wait for the async workspace bootstrap on slower CI/Windows workers.
  configure({ asyncUtilTimeout: 5000 });
  backend.data = {
    tasks: [],
    lists: [{ id: "personal", name: "Personal" }],
    reflections: [],
    sessions: [],
    profile: { display_name: "", reduce_motion: false, remember_drafts: true },
    clockOffset: 0,
  };
  backend.fail = false;
  backend.id = 1;
  localStorage.clear();
  HTMLDialogElement.prototype.showModal = function () {
    this.open = true;
  };
  HTMLDialogElement.prototype.close = function () {
    this.open = false;
  };
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});
it("creates, completes, restores, edits, deletes and undoes deletion through the approved workspace", async () => {
  render(<App />);
  const input = await screen.findByRole("textbox", { name: "New task" });
  await userEvent.type(input, "Review cover{Enter}");
  await screen.findByRole("button", { name: "Review cover" });
  expect(backend.data.tasks[0].user_id).toBe("alice");
  await userEvent.click(
    screen.getByRole("button", { name: "Complete Review cover" }),
  );
  await waitFor(() => expect(backend.data.tasks[0].isCompleted).toBe(true));
  await userEvent.click(
    screen.getByRole("button", { name: "Undo Review cover" }),
  );
  await waitFor(() => expect(backend.data.tasks[0].isCompleted).toBe(false));
  await userEvent.click(
    screen.getByRole("button", { name: "Edit Review cover" }),
  );
  await userEvent.clear(screen.getByLabelText("Task"));
  await userEvent.type(screen.getByLabelText("Task"), "Final cover");
  await userEvent.click(screen.getByRole("button", { name: "Save task" }));
  await screen.findByRole("button", { name: "Final cover" });
  await userEvent.click(
    screen.getByRole("button", { name: "Delete Final cover" }),
  );
  await waitFor(() =>
    expect(screen.queryByRole("button", { name: "Final cover" })).toBeNull(),
  );
  expect(backend.data.tasks[0].deleted_at).toBeTruthy();
  await userEvent.click(
    screen.getByRole("button", { name: "Undo", exact: true }),
  );
  await screen.findByRole("button", { name: "Final cover" });
  expect(backend.data.tasks[0].deleted_at).toBeNull();
});
it("retains a network-failed add and persists successful data across remounts", async () => {
  const first = render(<App />);
  const input = await screen.findByRole("textbox", { name: "New task" });
  backend.fail = true;
  await userEvent.type(input, "Keep draft{Enter}");
  expect((await screen.findByRole("alert")).textContent).toContain(
    "Network unavailable",
  );
  expect(input.value).toBe("Keep draft");
  await userEvent.click(
    screen.getByRole("button", { name: "Add", exact: true }),
  );
  await screen.findByRole("button", { name: "Keep draft" });
  first.unmount();
  render(<App />);
  await screen.findByRole("button", { name: "Keep draft" });
});
it("searches and filters real task state and handles expired sessions", async () => {
  render(<App />);
  const input = await screen.findByRole("textbox", { name: "New task" });
  await userEvent.type(input, "Read report{Enter}");
  await screen.findByRole("button", { name: "Read report" });
  await userEvent.click(screen.getByRole("button", { name: "Search tasks" }));
  await userEvent.type(screen.getByRole("searchbox"), "missing");
  expect(screen.getByText("No matching tasks.")).toBeTruthy();
  await userEvent.clear(screen.getByRole("searchbox"));
  await userEvent.click(
    screen.getByRole("button", { name: "Done", exact: true }),
  );
  expect(screen.queryByRole("button", { name: "Read report" })).toBeNull();
  const { act } = await import("@testing-library/react");
  await act(async () => backend.events("SIGNED_OUT", null));
  await screen.findByRole("heading", { name: /A little progress/ });
  expect(screen.getByRole("link", { name: "Sign in", exact: true }).getAttribute("href")).toBe("/?auth=signin");
  expect(screen.queryByRole("textbox", { name: "New task" })).toBeNull();
});
