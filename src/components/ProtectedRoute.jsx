import { useEffect, useState } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { onIdTokenChanged } from "firebase/auth";
import { auth } from "../firebase";
import { verificationPath } from "../data/emailVerification";

function ProtectedRoute({ children }) {
  const { pathname } = useLocation();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onIdTokenChanged(auth, (currentUser) => {
      setUser(currentUser ? { emailVerified: currentUser.emailVerified } : null);
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  if (loading) {
    return (
      <div
        style={{
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "var(--vorixo-purple-surface)",
          color: "var(--vorixo-purple)",
          fontSize: "18px",
          fontWeight: "700",
        }}
      >
        Loading Vorixo AI...
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }
  if (!user.emailVerified) return <Navigate to={verificationPath(pathname)} replace />;

  return children;
}

export default ProtectedRoute;
