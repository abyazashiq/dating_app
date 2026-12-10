"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { brand } from "@/src/core/brand";

interface InstallEvent extends Event {
  prompt(): Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

function subscribeToDisplayMode(listener: () => void) {
  const query = window.matchMedia("(display-mode: standalone)");
  query.addEventListener("change", listener);
  return () => query.removeEventListener("change", listener);
}
function iosInstallAvailable() {
  const ios = /iPad|iPhone|iPod/.test(navigator.userAgent)
    || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  const standalone = window.matchMedia("(display-mode: standalone)").matches
    || ("standalone" in navigator && navigator.standalone === true);
  return ios && !standalone;
}
function isInstallEvent(event: Event): event is InstallEvent {
  return "prompt" in event && typeof event.prompt === "function" && "userChoice" in event;
}

export function InstallPrompt() {
  const [installEvent, setInstallEvent] = useState<InstallEvent | null>(null);
  const ios = useSyncExternalStore(subscribeToDisplayMode, iosInstallAvailable, () => false);
  const [installed, setInstalled] = useState(false);
  const [status, setStatus] = useState("");
  useEffect(() => {
    const onPrompt = (event: Event) => {
      if (!isInstallEvent(event)) return;
      event.preventDefault();
      setInstallEvent(event);
    };
    const onInstalled = () => { setInstallEvent(null); setInstalled(true); setStatus(`${brand.name} is installed.`); };
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);
  async function install() {
    if (!installEvent) return;
    try {
      await installEvent.prompt();
      const choice = await installEvent.userChoice;
      setStatus(choice.outcome === "accepted" ? "Installation requested." : `You can keep using ${brand.name} in your browser.`);
    } catch {
      setStatus("Installation is unavailable. Keep using your browser.");
    } finally { setInstallEvent(null); }
  }
  return (
    <div className="install-prompt">
      {installEvent && <button className="button button-secondary" onClick={install}>Install {brand.name}</button>}
      {ios && !installed && <p>To install on iPhone or iPad: open in Safari, tap Share, then Add to Home Screen.</p>}
      <p role="status">{status}</p>
    </div>
  );
}
