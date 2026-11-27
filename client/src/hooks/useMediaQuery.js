import { useSyncExternalStore } from "react";

export function useMediaQuery(query) {
  return useSyncExternalStore(
    (onChange) => {
      const mql = window.matchMedia(query);
      mql.addEventListener("change", onChange);
      return () => mql.removeEventListener("change", onChange);
    },
    () => window.matchMedia(query).matches,
    () => false
  );
}

export function useBreakpoint() {
  const isTablet = useMediaQuery("(min-width: 48em)");
  const isDesktop = useMediaQuery("(min-width: 64em)");
  const canHover = useMediaQuery("(hover: hover) and (pointer: fine)");

  return { isMobile: !isTablet, isTablet: isTablet && !isDesktop, isDesktop, canHover };
}
