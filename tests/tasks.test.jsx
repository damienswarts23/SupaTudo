// @vitest-environment jsdom
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import TaskEditor from "../src/components/TaskEditor";
import Review from "../src/components/Review";
import Lists from "../src/components/Lists";
import { remainingSeconds } from "../src/lib/dates";
beforeEach(() => {
  localStorage.clear();
  HTMLDialogElement.prototype.showModal = function () {
    this.open = true;
  };
  HTMLDialogElement.prototype.close = function () {
    this.open = false;
  };
});
afterEach(cleanup);
it("retains a failed task edit draft and closes only after a successful write", async () => {
  const onSave = vi
      .fn()
      .mockResolvedValueOnce(false)
      .mockResolvedValueOnce(true),
    onClose = vi.fn();
  render(
    <TaskEditor
      userId="alice"
      task={{ id: 1, name: "Review brief", task_date: "2026-12-02" }}
      lists={[]}
      busy={false}
      remember
      onSave={onSave}
      onClose={onClose}
    />,
  );
  const input = screen.getByLabelText("Task");
  await userEvent.clear(input);
  await userEvent.type(input, "Edited brief");
  await userEvent.click(screen.getByRole("button", { name: "Save task" }));
  expect(onClose).not.toHaveBeenCalled();
  expect(input.value).toBe("Edited brief");
  await userEvent.click(screen.getByRole("button", { name: "Save task" }));
  expect(onClose).toHaveBeenCalled();
});
it("retains unsaved reflection text across a refresh and scopes drafts to the owner", async () => {
  const props = {
    date: "2026-12-02",
    tasks: [],
    reflections: [],
    userId: "alice",
    remember: true,
    onSave: vi.fn().mockResolvedValue(false),
    onClose: vi.fn(),
  };
  const first = render(<Review {...props} />);
  await userEvent.type(
    screen.getByLabelText("A note about today"),
    "A private draft",
  );
  await userEvent.click(
    screen.getByRole("button", { name: "Save reflection" }),
  );
  expect(props.onClose).not.toHaveBeenCalled();
  first.unmount();
  const second = render(<Review {...props} />);
  expect(screen.getByLabelText("A note about today").value).toBe(
    "A private draft",
  );
  second.unmount();
  render(<Review {...props} userId="bob" />);
  expect(screen.getByLabelText("A note about today").value).toBe("");
});
it("requires confirmation for list deletion and preserves failed new-list input", async () => {
  const onDelete = vi.fn(),
    onSave = vi.fn().mockResolvedValue(false);
  render(
    <Lists
      lists={[{ id: "one", name: "Work" }]}
      onDelete={onDelete}
      onSave={onSave}
      onClose={vi.fn()}
    />,
  );
  await userEvent.click(screen.getByRole("button", { name: "Delete" }));
  expect(onDelete).not.toHaveBeenCalled();
  await userEvent.click(screen.getByRole("button", { name: "Confirm delete" }));
  expect(onDelete).toHaveBeenCalledWith("one");
  await userEvent.type(screen.getByLabelText("New list"), "Reading");
  await userEvent.click(screen.getByRole("button", { name: "Create list" }));
  expect(screen.getByLabelText("New list").value).toBe("Reading");
});
it("derives remaining time from a persistent deadline instead of background interval ticks", () => {
  const session = {
    status: "running",
    ends_at: "2026-12-02T12:25:00Z",
    remaining_seconds: 1500,
  };
  expect(remainingSeconds(session, Date.parse("2026-12-02T12:10:00Z"))).toBe(
    900,
  );
  expect(remainingSeconds(session, Date.parse("2026-12-02T12:30:00Z"))).toBe(0);
  expect(
    remainingSeconds(
      { ...session, status: "paused", remaining_seconds: 412 },
      Date.parse("2026-12-02T13:00:00Z"),
    ),
  ).toBe(412);
});

it("renames an unscheduled task without silently assigning a date or list", async () => {
  const task = { id: 17, name: "Unscheduled", task_date: null, list_id: null };
  const onSave = vi.fn().mockResolvedValue(true);
  render(
    <TaskEditor
      task={task}
      date="2026-12-02"
      listId="personal"
      lists={[{ id: "personal", name: "Personal" }]}
      userId="alice"
      remember
      onSave={onSave}
      onClose={vi.fn()}
    />,
  );
  await userEvent.click(screen.getByRole("button", { name: "Save task" }));
  expect(onSave).toHaveBeenCalledWith(task, {
    name: "Unscheduled",
    task_date: null,
    list_id: null,
  });
});
