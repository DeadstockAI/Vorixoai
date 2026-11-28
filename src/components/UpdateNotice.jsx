import { useEffect, useState } from "react";
import "./UpdateNotice.css";

const releaseSelector = 'meta[name="vorixo-release"]';
const protectedPaths = new Set(["/signup", "/login", "/verify-email", "/connect-store", "/upload", "/settings"]);
const inputSelector = "input, textarea, select, [contenteditable='true']";
const automaticUpdateKey = "vorixo.lastAutomaticUpdate";

export default function UpdateNotice() {
  const [update, setUpdate] = useState("");

  useEffect(() => {
    const currentRelease = document.querySelector(releaseSelector)?.content;
    if (!currentRelease) return;

    let active = true;
    let checking = false;
    let available = "";
    let lastInteraction = Date.now();
    const editedFields = new WeakSet();

    function noteInteraction(event) {
      lastInteraction = Date.now();
      if (event.type === "input" && event.target instanceof Element && event.target.matches(inputSelector)) {
        editedFields.add(event.target);
      }
    }

    function reloadWhenIdle() {
      const path = window.location.pathname.replace(/\/+$/, "") || "/";
      if (!available || protectedPaths.has(path) || Date.now() - lastInteraction < 30000 ||
          document.activeElement?.matches(inputSelector) || document.querySelector('[aria-busy="true"]') ||
          [...document.querySelectorAll(inputSelector)].some((field) => editedFields.has(field) &&
            (field.matches('select, input[type="checkbox"], input[type="radio"], [contenteditable]') || field.value))) return;
      try {
        if (sessionStorage.getItem(automaticUpdateKey) === available) return;
        sessionStorage.setItem(automaticUpdateKey, available);
      } catch {
        return;
      }
      window.location.reload();
    }

    async function checkRelease() {
      if (checking) return;
      checking = true;
      try {
        const response = await fetch(`/?versionCheck=${Date.now()}`, { cache: "no-store" });
        if (!response.ok) return;
        const html = new DOMParser().parseFromString(await response.text(), "text/html");
        const latest = html.querySelector(releaseSelector)?.content;
        if (active && latest && latest !== currentRelease) {
          available = latest;
          setUpdate(latest);
          reloadWhenIdle();
        }
      } catch {
        // An unavailable network should not interrupt the current session.
      } finally {
        checking = false;
      }
    }

    checkRelease();
    const checkTimer = window.setInterval(checkRelease, 60000);
    const idleTimer = window.setInterval(reloadWhenIdle, 5000);
    const topics = ["pointerdown", "keydown", "input"];
    topics.forEach((event) => document.addEventListener(event, noteInteraction));
    document.addEventListener("visibilitychange", checkRelease);

    return () => {
      active = false;
      window.clearInterval(checkTimer);
      window.clearInterval(idleTimer);
      topics.forEach((event) => document.removeEventListener(event, noteInteraction));
      document.removeEventListener("visibilitychange", checkRelease);
    };
  }, []);

  if (!update) return null;
  return (
    <div className="update-notice" role="status">
      <div className="update-notice-icon" aria-hidden="true">↑</div>
      <div className="update-notice-copy">
        <strong>New version available</strong>
        <span>Vorixo refreshes when you’re idle and have no edits in progress.</span>
      </div>
      <button type="button" onClick={() => window.location.reload()}>Update now</button>
    </div>
  );
}
