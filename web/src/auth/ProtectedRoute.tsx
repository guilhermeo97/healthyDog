import { Navigate, Outlet, useLocation } from "react-router";
import { useAuth } from "./auth-context";

export function ProtectedRoute() {
  const { session } = useAuth();
  const location = useLocation();

  if (session.status === "user") return <Outlet />;

  // Quem saiu de propósito começa do início no próximo login
  const signedOut =
    session.status === "guest" && session.reason === "signed-out";
  return (
    <Navigate
      to="/login"
      replace
      state={signedOut ? null : { from: location }}
    />
  );
}
