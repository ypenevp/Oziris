import { useQuery } from "@tanstack/react-query";
import useAuthStore, { selectIsAuthenticated } from "@/store/AuthStore";
import { getMe } from "@/services/auth";

export const profileKeys = {
  all: ["profile"],
  me: () => [...profileKeys.all, "me"],
};

export function useProfile() {
  const isAuthenticated = useAuthStore(selectIsAuthenticated);
  return useQuery({
    queryKey: profileKeys.me(),
    queryFn: ({ signal }) => getMe({ signal }),
    enabled: isAuthenticated,
  });
}
