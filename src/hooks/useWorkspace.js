import { useCallback, useEffect, useRef, useState } from "react";
import { readWorkspace } from "../lib/workspace";

export default function useWorkspace(userId) {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [savedAt, setSavedAt] = useState(null);
  const alive = useRef(true),
    lock = useRef(false),
    generation = useRef(0);
  const refresh = useCallback(async () => {
    if (lock.current) return;
    const request = ++generation.current;
    setRefreshing(true);
    try {
      const next = await readWorkspace(userId);
      if (alive.current && generation.current === request) {
        setData(next);
        setError("");
        setSavedAt(new Date());
      }
    } catch (err) {
      if (alive.current && generation.current === request)
        setError(err.message);
    } finally {
      if (alive.current && generation.current === request) setRefreshing(false);
    }
  }, [userId]);
  useEffect(() => {
    alive.current = true;
    refresh();
    const visible = () => {
      if (document.visibilityState === "visible") refresh();
    };
    window.addEventListener("online", visible);
    window.addEventListener("focus", visible);
    document.addEventListener("visibilitychange", visible);
    const interval = setInterval(visible, 30000);
    return () => {
      alive.current = false;
      clearInterval(interval);
      window.removeEventListener("online", visible);
      window.removeEventListener("focus", visible);
      document.removeEventListener("visibilitychange", visible);
    };
  }, [refresh]);
  const run = async (operation, update) => {
    if (lock.current) return false;
    lock.current = true;
    generation.current++;
    setRefreshing(false);
    setBusy(true);
    setError("");
    try {
      const value = await operation();
      if (alive.current) {
        setData((previous) => update(previous, value));
        setSavedAt(new Date());
      }
      return true;
    } catch (err) {
      if (alive.current) setError(err.message);
      return false;
    } finally {
      lock.current = false;
      if (alive.current) setBusy(false);
    }
  };
  return { data, error, busy, refreshing, savedAt, refresh, run, setError };
}
