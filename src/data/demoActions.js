import { createContext } from "react";

export const DemoActionContext = createContext(null);

export const businessProposal = {
  id: "demo-1",
  title: "Test a 10% markdown on Classic Canvas Backpack",
  product: "Classic Canvas Backpack",
  oldPrice: 45,
  price: 40.5,
};

export function readDemoActionState() {
  try {
    return JSON.parse(sessionStorage.getItem("vorixo.demo.actions") ?? "{}") ?? {};
  } catch {
    return {};
  }
}
