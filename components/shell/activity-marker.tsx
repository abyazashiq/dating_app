"use client";
import { useEffect } from "react";

/** Explicit POST: account activity never changes as a side effect of a GET. */
export function ActivityMarker() {
  useEffect(() => {
    if (document.visibilityState !== "visible") return;
    void fetch("/api/v1/me/activity", {
      method: "POST", credentials: "same-origin", cache: "no-store",
    }).catch(() => { /* Offline activity is not queued or counted. */ });
  }, []);
  return null;
}
