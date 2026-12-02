import { useContext, useEffect, useRef } from "react";
import { WorkspaceError } from "../lib/ui-context";
export default function Modal({ children, onClose, label, busy = false }) {
  const dialog = useRef(null);
  const error = useContext(WorkspaceError);
  useEffect(() => {
    const el = dialog.current;
    el.showModal();
    return () => el.close();
  }, []);
  return (
    <dialog
      ref={dialog}
      className="modal"
      aria-label={label}
      onCancel={(event) => {
        event.preventDefault();
        if (!busy) onClose();
      }}
    >
      {error && (
        <p role="alert" className="error">
          {error}
        </p>
      )}
      {children}
    </dialog>
  );
}
