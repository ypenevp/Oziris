import { useEffect } from "react";
import { useNavigate } from "react-router";
import { logout } from "@/services/auth";
import useAuthStore from "@/store/AuthStore";

const EVENTS = ["pointerdown", "keydown", "scroll", "touchstart"];

export default function useIdleLogout(enabled, minutes = 30) {
  const navigate = useNavigate();

  useEffect(() => {
    if (!enabled) return;
    let timer;
    const restart = () => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        const { refreshToken, clearSession } = useAuthStore.getState();
        if (refreshToken) logout({ refreshToken }).catch(() => {});
        clearSession();
        navigate("/login", { replace: true, state: { notice: "auth.login.idle" } });
      }, minutes * 60 * 1000);
    };
    restart();
    EVENTS.forEach((e) => window.addEventListener(e, restart, { passive: true }));
    return () => {
      clearTimeout(timer);
      EVENTS.forEach((e) => window.removeEventListener(e, restart));
    };
  }, [enabled, minutes, navigate]);
}
