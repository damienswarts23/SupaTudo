import { useRef } from "react";

// Reuse an insert identity if the server committed but its response was lost.
export default function useRequestId(userId, context, remember) {
  const id = useRef(null);
  const key = `supatudo.draft.${userId}.request.${context}`;
  function get() {
    if (!id.current) {
      try {
        if (remember) id.current = localStorage.getItem(key);
      } catch {
        /* Browser storage may be unavailable. */
      }
      id.current ||= crypto.randomUUID();
      try {
        if (remember) localStorage.setItem(key, id.current);
      } catch {
        /* In-memory retries still use the same identity. */
      }
    }
    return id.current;
  }
  function clear() {
    id.current = null;
    try {
      localStorage.removeItem(key);
    } catch {
      /* In-memory clear still works. */
    }
  }
  return { get, clear };
}
