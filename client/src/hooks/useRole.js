import useAuthStore from "@/store/AuthStore";
import { tokenClaims } from "@/utils/token";

export default function useRole() {
  return useAuthStore((s) => tokenClaims(s.accessToken)?.role ?? null);
}
