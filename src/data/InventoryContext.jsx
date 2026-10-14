import { createContext, useContext, useState } from "react";
import { analyzeInventory as runAnalysis } from "../utils/AnalysisEngine";

const InventoryContext = createContext();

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

export function useInventory() {
  const context = useContext(InventoryContext);

  if (!context) {
    throw new Error(
      "useInventory must be used inside an InventoryProvider."
    );
  }

  return context;
}