import { useState } from "react";
export function readDraft(key, fallback) {
  try {
    return localStorage.getItem(key) ?? fallback;
  } catch {
    return fallback;
  }
}
export function clearDrafts(userId) {
  try {
    for (const key of Object.keys(localStorage))
      if (key.startsWith(`supatudo.draft.${userId}.`))
        localStorage.removeItem(key);
  } catch {
    /* Storage can be disabled. */
  }
}
export default function useDraft(userId, context, fallback, remember = true) {
  const key = `supatudo.draft.${userId}.${context}`;
  const [value, setValue] = useState(() =>
    remember ? readDraft(key, fallback) : fallback,
  );
  function change(next) {
    setValue(next);
    try {
      if (remember && next !== fallback) localStorage.setItem(key, next);
      else localStorage.removeItem(key);
    } catch {
      /* Keep the in-memory draft even when storage is unavailable. */
    }
  }
  function clear(next = "") {
    setValue(next);
    try {
      localStorage.removeItem(key);
    } catch {
      /* In-memory clear still works. */
    }
  }
  return [value, change, clear];
}
