import { useEffect, useState } from "react";
import { doc, onSnapshot } from "firebase/firestore";
import { db } from "../firebase";

export function useSalesHistory(uid) {
  const [history, setHistory] = useState({});
  useEffect(() => {
    if (!uid) return;
    const update = (source, value) => setHistory((current) => ({
      ...(current.uid === uid ? current : {}),
      uid, [source]: value,
    }));
    const stop = ["shopify", "standalone"].map((source) =>
      onSnapshot(doc(db, "users", uid, "salesHistory", source),
        (snapshot) => update(source, snapshot.data()), () => update(source, null)));
    return () => stop.forEach((unsubscribe) => unsubscribe());
  }, [uid]);
  if (history.uid !== uid) return undefined;
  return [history.shopify, history.standalone].filter(Boolean).sort((a, b) => b.syncedAt - a.syncedAt)[0]?.days;
}
