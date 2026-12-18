import { useCallback, useMemo, useSyncExternalStore } from "react";

export const BREAKPOINTS = {
  sm: "(min-width: 40rem)",
  lg: "(min-width: 64rem)",
  xl: "(min-width: 80rem)",
  belowSm: "(max-width: 39.99rem)",
  belowLg: "(max-width: 63.99rem)",
};

function getMediaQueryList(query) {
  if (typeof window === "undefined") return null;

  try {
    const media = window.matchMedia?.(query);
    return typeof media?.matches === "boolean" ? media : null;
  } catch {
    return null;
  }
}

export function useMediaQuery(query, defaultValue = false) {
  const media = useMemo(() => getMediaQueryList(query), [query]);

  const subscribe = useCallback((onChange) => {
    if (typeof media?.addEventListener === "function" && typeof media.removeEventListener === "function") {
      media.addEventListener("change", onChange);
      return () => media.removeEventListener("change", onChange);
    }

    if (typeof media?.addListener === "function" && typeof media.removeListener === "function") {
      media.addListener(onChange);
      return () => media.removeListener(onChange);
    }

    return () => {};
  }, [media]);

  return useSyncExternalStore(
    subscribe,
    () => media?.matches ?? defaultValue,
    () => defaultValue,
  );
}

export default useMediaQuery;
