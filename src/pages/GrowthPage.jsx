import { Link } from "react-router-dom";
import { auth } from "../firebase";
import AppSidebar from "../components/AppSidebar";
import GrowthTools from "../components/GrowthTools";
import PlanStrip from "../components/PlanStrip";
import "./DashboardPage.css";

export default function GrowthPage({ tool }) {
  const title = tool === "marketing" ? "Marketing" : "Demand Forecast";
  return (
    <div className="dashboard-shell">
      <AppSidebar />
      <main className="dashboard-main">
        <PlanStrip />
        <header className="dashboard-header">
          <h1>{title}</h1>
          <Link to="/dashboard">Back to overview</Link>
        </header>
        <GrowthTools uid={auth.currentUser?.uid} tool={tool} />
      </main>
    </div>
  );
}
