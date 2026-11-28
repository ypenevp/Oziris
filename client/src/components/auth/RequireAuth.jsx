import { Navigate, Outlet, useLocation } from "react-router";
import useAuthStore, { selectIsAuthenticated } from "@/store/AuthStore";

export default function RequireAuth() {
  const isAuthenticated = useAuthStore(selectIsAuthenticated);
  const location = useLocation();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }
  return <Outlet />;
}
