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
import DemoRecommendations from "./pages/DemoRecommendations";
import MockStore from "./pages/MockStore";
import ConnectStore from "./pages/ConnectStore";
import VerifyEmail from "./pages/VerifyEmail";

import Terms from "./pages/Terms";
import Privacy from "./pages/Privacy";
import Contact from "./pages/Contact";
import NotFound from "./pages/NotFound";

import GrowthPage from "./pages/GrowthPage";
import DemoWorkspace from "./pages/DemoWorkspace";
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
        <Route path="/verify-email" element={<VerifyEmail />} />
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
        <Route
          path="/demo/recommendations"
          element={<DemoRecommendations />}
        />
        {import.meta.env.DEV && <Route path="/demo/mock-store" element={<MockStore />} />}

        <Route path="/demo/forecast" element={<DemoWorkspace page="Demand Forecast" tool="forecast" />} />
        <Route path="/demo/marketing" element={<DemoWorkspace page="Marketing" tool="marketing" />} />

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
        <Route path="/forecast" element={<ProtectedRoute><GrowthPage tool="forecast" /></ProtectedRoute>} />
        <Route path="/marketing" element={<ProtectedRoute><GrowthPage tool="marketing" /></ProtectedRoute>} />
        <Route path="/connect-store" element={<ProtectedRoute><ConnectStore /></ProtectedRoute>} />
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
