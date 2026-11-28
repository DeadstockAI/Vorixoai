import { useEffect, useState } from "react";
import { workspaceRequest } from "./workspace";

export function useRecommendationQueue(refresh = 0) {
  const [queue, setQueue] = useState(null);
  useEffect(() => {
    let mounted = true;
    let checking = false;
    async function refreshQueue() {
      if (checking || document.visibilityState !== "visible") return;
      checking = true;
      try {
        const result = await workspaceRequest("workspace-tools", { action: "recommendation-queue" });
        if (mounted) setQueue(result);
      } catch {
        // Keep previously loaded recommendations if the connection drops.
      } finally {
        checking = false;
      }
    }
    refreshQueue();
    const timer = window.setInterval(refreshQueue, 15000);
    document.addEventListener("visibilitychange", refreshQueue);
    return () => {
      mounted = false;
      clearInterval(timer);
      document.removeEventListener("visibilitychange", refreshQueue);
    };
  }, [refresh]);

  async function setStatus(key, status) {
    await workspaceRequest("workspace-tools", { action: "recommendation-status", key, status });
    setQueue((current) => ({ ...current, statuses: { ...current?.statuses, [key]: status } }));
  }

  return { queue, setStatus };
}
