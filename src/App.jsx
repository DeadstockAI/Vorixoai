import {
  Routes,
  Route,
} from "react-router-dom";

import Hero from "./components/Hero";
import ProtectedRoute from "./components/ProtectedRoute";
import UpdateNotice from "./components/UpdateNotice";

import Login from "./pages/Login";
import Signup from "./pages/Signup";

import DemoDashboard from "./pages/DemoDashboard";
import DemoInventory from "./pages/DemoInventory";

import Terms from "./pages/Terms";
import Privacy from "./pages/Privacy";
import Contact from "./pages/Contact";
import NotFound from "./pages/NotFound";

import DashboardPage from "./pages/DashboardPage";
import UploadInventory from "./pages/UploadInventory";
import InventoryPage from "./pages/InventoryPage";
import AIRecommendations from "./pages/AIRecommendations";
import Settings from "./pages/Settings";

function App() {
  return (
    <>
      <UpdateNotice />

      <Routes>
        {/* Public website */}
        <Route
          path="/"
          element={<Hero />}
        />

        <Route
          path="/login"
          element={<Login />}
        />

        <Route
          path="/signup"
          element={<Signup />}
        />

        {/* Public demo */}
        <Route
          path="/demo"
          element={<DemoDashboard />}
        />

        <Route
          path="/demo/inventory"
          element={<DemoInventory />}
        />

        {/* Public information */}
        <Route
          path="/terms"
          element={<Terms />}
        />

        <Route
          path="/privacy"
          element={<Privacy />}
        />

        <Route
          path="/contact"
          element={<Contact />}
        />

        {/* Customer workspace */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <DashboardPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/inventory"
          element={
            <ProtectedRoute>
              <InventoryPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/recommendations"
          element={
            <ProtectedRoute>
              <AIRecommendations />
            </ProtectedRoute>
          }
        />

        <Route
          path="/upload"
          element={
            <ProtectedRoute>
              <UploadInventory />
            </ProtectedRoute>
          }
        />

        <Route
          path="/settings"
          element={
            <ProtectedRoute>
              <Settings />
            </ProtectedRoute>
          }
        />

        {/* Anything else */}
        <Route
          path="*"
          element={<NotFound />}
        />
      </Routes>
    </>
  );
}

export default App;