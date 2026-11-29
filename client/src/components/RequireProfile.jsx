import { Navigate, Outlet } from "react-router";
import QueryState from "@/components/ui/QueryState";
import { useCitizenProfile } from "@/hooks/useCitizen";
import { pageStyle } from "@/theme/ui";

export default function RequireProfile() {
  const profile = useCitizenProfile();

  if (profile.error?.status === 404) return <Navigate to="/questions" replace />;
  if (profile.isPending || profile.isError) {
    return (
      <div style={pageStyle}>
        <QueryState query={profile} />
      </div>
    );
  }
  return <Outlet />;
}
