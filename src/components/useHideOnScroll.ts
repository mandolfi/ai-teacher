"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  initialBarState, nextBarState, type BarScrollState,
} from "../lib/bar-visibility";

/**
 * While `enabled` (lesson view), hides the top bar on scroll down and
 * shows it again on scroll up / near the top. Disabled anywhere else:
 * the bar simply stays visible and no listener is attached.
 */
export function useHideOnScroll(enabled: boolean) {
  const [hidden, setHidden] = useState(false);
  const stateRef = useRef<BarScrollState>(initialBarState(0));

  const show = useCallback(() => {
    stateRef.current = initialBarState(
      typeof window === "undefined" ? 0 : window.scrollY,
    );
    setHidden(false);
  }, []);

  useEffect(() => {
    if (!enabled) {
      stateRef.current = initialBarState(0);
      setHidden(false);
      return;
    }
    stateRef.current = initialBarState(window.scrollY);
    setHidden(false);
    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        ticking = false;
        const next = nextBarState(stateRef.current, window.scrollY);
        if (next.hidden !== stateRef.current.hidden) setHidden(next.hidden);
        stateRef.current = next;
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [enabled]);

  return { hidden: enabled && hidden, show };
}
