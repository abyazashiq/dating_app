"use client";
import { useCallback, useEffect, useRef, useState } from "react";

/** One in-flight read, visible-only timer, focus/reconnect wakeup, bounded backoff. */
export function useVisiblePolling(load: (isCurrent: () => boolean) => Promise<void>) {
  const loadRef = useRef(load);
  const trigger = useRef<() => Promise<void>>(async () => {});
  const [error, setError] = useState("");
  const [refreshing, setRefreshing] = useState(false);
  useEffect(() => { loadRef.current = load; }, [load]);
  useEffect(() => {
    let disposed = false, inFlight = false, backoff = 7000;
    let timer: ReturnType<typeof setTimeout> | undefined;
    async function run() {
      if (disposed || inFlight || document.visibilityState !== "visible") return;
      clearTimeout(timer);
      inFlight = true; setRefreshing(true);
      try {
        await loadRef.current(() => !disposed);
        if (!disposed) setError("");
        backoff = 7000;
      } catch (e) {
        if (!disposed) setError(e instanceof Error ? e.message : "Refresh to try again.");
        backoff = Math.min(60000, backoff * 2);
      } finally {
        inFlight = false;
        if (!disposed) { setRefreshing(false); timer = setTimeout(run, backoff); }
      }
    }
    const wake = () => { void run(); };
    trigger.current = run;
    void run();
    document.addEventListener("visibilitychange", wake);
    window.addEventListener("online", wake);
    window.addEventListener("focus", wake);
    return () => {
      disposed = true; clearTimeout(timer);
      trigger.current = async () => {};
      document.removeEventListener("visibilitychange", wake);
      window.removeEventListener("online", wake);
      window.removeEventListener("focus", wake);
    };
  }, []);
  const refresh = useCallback(() => trigger.current(), []);
  return { error, refreshing, refresh };
}
