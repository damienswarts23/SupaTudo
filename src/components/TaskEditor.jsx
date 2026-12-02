import Modal from "./Modal";
import useDraft from "../hooks/useDraft";
import useRequestId from "../hooks/useRequestId";
export default function TaskEditor({
  task,
  date,
  listId,
  lists,
  userId,
  remember,
  busy,
  onSave,
  onClose,
}) {
  const context = task ? `task.${task.id}` : `new.${date}.${listId || "none"}`;
  const request = useRequestId(userId, `editor.${context}`, remember);
  const [name, setName, clearName] = useDraft(
    userId,
    `${context}.name`,
    task?.name || "",
    remember,
  );
  const [scheduled, setDate, clearDate] = useDraft(
    userId,
    `${context}.date`,
    task ? task.task_date || "" : date,
    remember,
  );
  const [list, setList, clearList] = useDraft(
    userId,
    `${context}.list`,
    task ? task.list_id || "" : listId || "",
    remember,
  );
  return (
    <Modal
      label={task ? "Edit task" : "New task"}
      onClose={onClose}
      busy={busy}
    >
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          if (!name.trim()) return;
          if (
            await onSave(task, {
              name: name.trim(),
              task_date: scheduled || null,
              list_id: list || null,
              ...(!task ? { request_id: request.get() } : {}),
            })
          ) {
            clearName();
            clearDate();
            clearList();
            request.clear();
            onClose();
          }
        }}
      >
        <h2>{task ? "Edit task" : "New task"}</h2>
        <label htmlFor="editName">Task</label>
        <input
          id="editName"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
          maxLength={200}
          autoFocus
        />
        <label htmlFor="editDate">Date</label>
        <input
          id="editDate"
          type="date"
          value={scheduled}
          onChange={(e) => setDate(e.target.value)}
        />
        <label htmlFor="editList">List</label>
        <select
          id="editList"
          value={list}
          onChange={(e) => setList(e.target.value)}
        >
          <option value="">No list</option>
          {lists.map((l) => (
            <option value={l.id} key={l.id}>
              {l.name}
            </option>
          ))}
        </select>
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
            Save task
          </button>
        </div>
      </form>
    </Modal>
  );
}
