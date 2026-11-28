import { useState } from "react";
import { analyzeInventory as runAnalysis } from "../utils/AnalysisEngine";

import { InventoryContext } from "./InventoryState";

export function InventoryProvider({ children }) {
  const [inventory, setInventory] = useState([]);
  const [analysis, setAnalysis] = useState(null);

  function analyzeInventory(data) {
    setInventory(data);

    const results = runAnalysis(data);

    setAnalysis(results);
  }

  return (
    <InventoryContext.Provider
      value={{
        inventory,
        analysis,
        analyzeInventory,
      }}
    >
      {children}
    </InventoryContext.Provider>
  );
}
