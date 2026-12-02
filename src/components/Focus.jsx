import { useEffect, useState } from "react";
import Modal from "./Modal";
import { remainingSeconds, pretty, dateKey } from "../lib/dates";
export default function Focus({
  active,
  sessions,
  tasks,
  clockOffset,
  busy,
  onAction,
  onClose,
}) {
  const [taskId, setTaskId] = useState("");
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    const tick = () => setNow(Date.now());
    const timer = setInterval(tick, 250);
    window.addEventListener("focus", tick);
    return () => {
      clearInterval(timer);
      window.removeEventListener("focus", tick);
    };
  }, []);
  const remaining = remainingSeconds(active, now + clockOffset);
  return (
    <Modal label="Focus session" onClose={onClose} busy={busy}>
      <h2>Focus session</h2>
      <p>Set aside a little time for one thing.</p>
      <label htmlFor="focusTask">Focus on</label>
      <select
        id="focusTask"
        value={active?.task_id || taskId}
        disabled={!!active || busy}
        onChange={(e) => setTaskId(e.target.value)}
      >
        <option value="">Unscheduled focus</option>
        {active?.task_id && !tasks.some((t) => t.id === active.task_id) && (
          <option value={active.task_id}>Deleted task</option>
        )}
        {tasks
          .filter((t) => !t.isCompleted || t.id === active?.task_id)
          .map((t) => (
            <option value={t.id} key={t.id}>
              {t.name}
            </option>
          ))}
      </select>
      <div className="timer-display" role="timer" aria-label="Time remaining">
        {String(Math.floor(remaining / 60)).padStart(2, "0")}:
        {String(remaining % 60).padStart(2, "0")}
      </div>
      <div className="timer-actions">
        <button
          className="secondary"
          disabled={!active || busy}
          onClick={() => onAction("reset", active.id)}
        >
          Reset
        </button>
        <button
          className="primary"
          disabled={busy}
          onClick={() =>
            !active
              ? onAction("start", null, taskId || null)
              : onAction(
                  remaining === 0
                    ? "complete"
                    : active.status === "running"
                      ? "pause"
                      : "resume",
                  active.id,
                )
          }
        >
          {!active
            ? "Start"
            : remaining === 0
              ? "Save completed session"
              : active.status === "running"
                ? "Pause"
                : "Resume"}
        </button>
      </div>
      <div className="modal-footer">
        <button className="secondary" onClick={onClose} disabled={busy}>
          Close
        </button>
      </div>
      <details className="history">
        <summary>
          Completed sessions (
          {sessions.filter((s) => s.status === "completed").length})
        </summary>
        {sessions
          .filter((s) => s.status === "completed")
          .sort((a, b) => b.completed_at.localeCompare(a.completed_at))
          .map((s) => (
            <div className="review-line" key={s.id}>
              <span>
                {tasks.find((t) => t.id === s.task_id)?.name ||
                  (s.task_id ? "Deleted task" : "Unscheduled focus")}
                <small>{pretty(dateKey(new Date(s.completed_at)))}</small>
              </span>
              <strong>25 min</strong>
            </div>
          ))}
      </details>
    </Modal>
  );
}
