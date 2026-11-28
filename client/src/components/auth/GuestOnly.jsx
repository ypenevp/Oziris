import { Navigate, Outlet } from "react-router";
import useAuthStore, { selectIsAuthenticated } from "@/store/AuthStore";

export default function GuestOnly() {
  const isAuthenticated = useAuthStore(selectIsAuthenticated);
  if (isAuthenticated) return <Navigate to="/" replace />;
  return <Outlet />;
}
