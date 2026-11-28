import { useEffect, useState } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { auth } from "../firebase";
import { watchInventory } from "./inventory";
import { workspaceRequest } from "./workspace";

const initialState = { inventory: [], user: null, loading: true, error: "", syncMessage: "" };

export function useLiveInventory({ refreshStore = false } = {}) {
  const [state, setState] = useState(initialState);

  useEffect(() => {
    let active = true;
    let stopInventory;
    const stopAuth = onAuthStateChanged(auth, (user) => {
      if (!active) return;
      stopInventory?.();
      setState({ ...initialState, user, loading: Boolean(user) });
      if (!user) return;
      const update = (change) => {
        if (active && auth.currentUser?.uid === user.uid) setState((current) => ({ ...current, ...change }));
      };
      stopInventory = watchInventory(
        user.uid,
        (inventory) => update({ inventory, loading: false, error: "" }),
        () => update({ loading: false, error: "Vorixo couldn’t load your inventory." }),
      );
      if (!refreshStore) return;

      async function refresh() {
        try {
          const result = await workspaceRequest("shopify-import", {});
          if (!active || auth.currentUser?.uid !== user.uid) return;
          if (result.status === "syncing") update({ syncMessage: "Shopify sync is in progress." });
          else if (result.status === "retrying") update({ syncMessage: "Shopify sync will retry automatically." });
          else if (result.syncedAt) update({ syncMessage: `Shopify last synced ${new Date(result.syncedAt).toLocaleString()}.` });
          const scan = result.firstScan ?? (await workspaceRequest("workspace-tools", { action: "first-store-scan" })).status;
          if (scan === "pending") update({ syncMessage: "Inventory is available. Your first automatic scan will retry on the next store update or visit." });
          else if (scan === "unavailable") update({ syncMessage: "Inventory is available. The first scan is waiting for Vorixo AI setup." });
          else if (scan === "plan-required") update({ syncMessage: "Inventory is available. An active trial or paid plan is needed for an AI scan." });
        } catch (err) {
          if (err.status === 502) update({ syncMessage: "Shopify couldn’t sync. Your existing catalog is still available." });
        }
      }

      refresh();
    });
    return () => {
      active = false;
      stopAuth();
      stopInventory?.();
    };
  }, [refreshStore]);

  return state;
}
