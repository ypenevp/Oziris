import useAuthStore from "@/store/AuthStore";

function roleFromToken(token) {
  if (!token) return null;
  try {
    const payload = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    return JSON.parse(atob(payload)).role ?? null;
  } catch {
    return null;
  }
}

export default function useRole() {
  return useAuthStore((s) => roleFromToken(s.accessToken));
}
