// @vitest-environment jsdom
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from "@testing-library/react";
import Focus from "../src/components/Focus";
beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date("2026-12-02T12:00:00Z"));
  HTMLDialogElement.prototype.showModal = function () {
    this.open = true;
  };
  HTMLDialogElement.prototype.close = function () {
    this.open = false;
  };
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
});
const props = {
  sessions: [],
  tasks: [{ id: 1, name: "Review brief", isCompleted: false }],
  clockOffset: 0,
  onClose: vi.fn(),
};
it("wires task selection, start, pause, resume and reset to the persisted session controls", () => {
  const action = vi.fn();
  const { rerender } = render(<Focus {...props} onAction={action} />);
  fireEvent.change(screen.getByLabelText("Focus on"), {
    target: { value: "1" },
  });
  fireEvent.click(screen.getByRole("button", { name: "Start" }));
  expect(action).toHaveBeenCalledWith("start", null, "1");
  const active = {
    id: "session",
    task_id: 1,
    status: "running",
    ends_at: "2026-12-02T12:25:00Z",
  };
  rerender(<Focus {...props} onAction={action} active={active} />);
  fireEvent.click(screen.getByRole("button", { name: "Pause" }));
  expect(action).toHaveBeenLastCalledWith("pause", "session");
  rerender(
    <Focus
      {...props}
      onAction={action}
      active={{ ...active, status: "paused", remaining_seconds: 1200 }}
    />,
  );
  expect(screen.getByRole("timer").textContent).toBe("20:00");
  fireEvent.click(screen.getByRole("button", { name: "Resume" }));
  expect(action).toHaveBeenLastCalledWith("resume", "session");
  fireEvent.click(screen.getByRole("button", { name: "Reset" }));
  expect(action).toHaveBeenLastCalledWith("reset", "session");
});
it("catches up after a suspended clock and restores the same deadline after remount", () => {
  const active = {
    id: "session",
    task_id: 1,
    status: "running",
    ends_at: "2026-12-02T12:25:00Z",
  };
  const action = vi.fn();
  const first = render(<Focus {...props} onAction={action} active={active} />);
  expect(screen.getByRole("timer").textContent).toBe("25:00");
  act(() => {
    vi.setSystemTime(new Date("2026-12-02T12:17:00Z"));
    vi.advanceTimersByTime(250);
  });
  expect(screen.getByRole("timer").textContent).toBe("08:00");
  first.unmount();
  render(<Focus {...props} onAction={action} active={active} />);
  expect(screen.getByRole("timer").textContent).toBe("08:00");
});
it("keeps a deleted task association visible in a running session and history", () => {
  const active = {
    id: "session",
    task_id: 1,
    status: "paused",
    remaining_seconds: 1200,
  };
  render(
    <Focus
      {...props}
      tasks={[]}
      active={active}
      sessions={[
        {
          id: "completed",
          task_id: 1,
          status: "completed",
          completed_at: "2026-12-02T11:00:00Z",
        },
      ]}
      onAction={vi.fn()}
    />,
  );
  expect(screen.getByRole("option", { name: "Deleted task" }).value).toBe("1");
  expect(screen.getAllByText("Deleted task")).toHaveLength(2);
});
