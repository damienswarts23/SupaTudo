import { useState } from "react";
import Modal from "./Modal";
import useDraft from "../hooks/useDraft";
import { pretty } from "../lib/dates";
export default function Review({
  date,
  tasks,
  reflections,
  userId,
  remember,
  busy,
  onSave,
  onClose,
}) {
  const [selected, setSelected] = useState(date);
  const reflection = reflections.find((r) => r.date === selected);
  return (
    <Modal label="Daily review" onClose={onClose} busy={busy}>
      <h2>Daily review</h2>
      <p>{pretty(selected)}</p>
      <label htmlFor="review-date">Review date</label>
      <input
        id="review-date"
        type="date"
        value={selected}
        onChange={(e) => {
          if (e.target.value) setSelected(e.target.value);
        }}
      />
      <Reflection
        key={selected}
        date={selected}
        tasks={tasks.filter((t) => t.task_date === selected)}
        content={reflection?.content || ""}
        userId={userId}
        remember={remember}
        busy={busy}
        onSave={onSave}
        onClose={onClose}
      />
      {!!reflections.length && (
        <details className="history">
          <summary>Previous reflections</summary>
          {[...reflections]
            .sort((a, b) => b.date.localeCompare(a.date))
            .map((r) => (
              <button
                className="history-entry"
                key={r.date}
                onClick={() => setSelected(r.date)}
              >
                {pretty(r.date)}
              </button>
            ))}
        </details>
      )}
    </Modal>
  );
}
function Reflection({
  date,
  tasks,
  content,
  userId,
  remember,
  busy,
  onSave,
  onClose,
}) {
  const [draft, setDraft, clear] = useDraft(
    userId,
    `reflection.${date}`,
    content,
    remember,
  );
  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        if (await onSave(date, draft)) {
          clear(draft);
          onClose();
        }
      }}
    >
      <div className="review-line">
        Completed<strong>{tasks.filter((t) => t.isCompleted).length}</strong>
      </div>
      <div className="review-line">
        Still to do<strong>{tasks.filter((t) => !t.isCompleted).length}</strong>
      </div>
      <label htmlFor="reflection">A note about today</label>
      <textarea
        id="reflection"
        placeholder="What went well? What could be better?"
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        maxLength={10000}
      />
      <div className="modal-footer">
        <button
          type="button"
          className="secondary"
          onClick={onClose}
          disabled={busy}
        >
          Cancel
        </button>
        <button className="primary" disabled={busy}>
          Save reflection
        </button>
      </div>
    </form>
  );
}
