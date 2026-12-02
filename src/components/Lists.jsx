import { useState } from "react";
import Modal from "./Modal";
export default function Lists({ lists, busy, onSave, onDelete, onClose }) {
  const [editing, setEditing] = useState(null),
    [name, setName] = useState(""),
    [confirm, setConfirm] = useState(null);
  return (
    <Modal label="Manage lists" onClose={onClose} busy={busy}>
      <h2>Your lists</h2>
      <p>Deleting a list keeps its tasks, without a list.</p>
      {lists.map((l) => (
        <div className="review-line" key={l.id}>
          <span>{l.name}</span>
          <span className="list-actions">
            <button
              disabled={busy}
              onClick={() => {
                setEditing(l.id);
                setName(l.name);
                setConfirm(null);
              }}
            >
              Rename
            </button>
            <button
              disabled={busy}
              onClick={async () => {
                if (confirm !== l.id) setConfirm(l.id);
                else {
                  await onDelete(l.id);
                  setConfirm(null);
                  if (editing === l.id) {
                    setEditing(null);
                    setName("");
                  }
                }
              }}
            >
              {confirm === l.id ? "Confirm delete" : "Delete"}
            </button>
          </span>
        </div>
      ))}
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          if (name.trim() && (await onSave(editing, name.trim()))) {
            setEditing(null);
            setName("");
          }
        }}
      >
        <label htmlFor="list-name">
          {editing ? "Rename list" : "New list"}
        </label>
        <input
          id="list-name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          maxLength={60}
          required
        />
        <div className="modal-footer">
          {editing && (
            <button
              type="button"
              className="secondary"
              disabled={busy}
              onClick={() => {
                setEditing(null);
                setName("");
              }}
            >
              Cancel rename
            </button>
          )}
          <button className="primary" disabled={busy}>
            {editing ? "Save name" : "Create list"}
          </button>
        </div>
      </form>
      <div className="modal-footer">
        <button className="secondary" disabled={busy} onClick={onClose}>
          Close
        </button>
      </div>
    </Modal>
  );
}
