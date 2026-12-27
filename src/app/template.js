"use client";

import { useEffect } from "react";
import { motion } from "framer-motion";
import { usePathname } from "next/navigation";
import {
  MOTION_PRESETS,
  refreshScrollTriggersSafely,
  useIsTouchDevice,
  usePrefersReducedMotion,
} from "@/lib/animation";

export default function Template({ children }) {
  const pathname = usePathname();
  const reducedMotion = usePrefersReducedMotion();
  const isTouch = useIsTouchDevice();

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (!window.location.hash) {
      if (window.__lenis && !reducedMotion) {
        window.__lenis.scrollTo(0, { immediate: true });
      } else {
        window.scrollTo(0, 0);
      }
    }
    const timer = setTimeout(() => {
      refreshScrollTriggersSafely();
    }, 180);
    return () => clearTimeout(timer);
  }, [pathname, reducedMotion]);

  const preset = reducedMotion
    ? MOTION_PRESETS.pageEntrance.reduced
    : isTouch
      ? MOTION_PRESETS.pageEntrance.mobile
      : MOTION_PRESETS.pageEntrance.desktop;

  return (
    <motion.div
      key={pathname}
      initial={preset.initial}
      animate={preset.animate}
      transition={preset.transition}
      className="w-full"
    >
      {children}
    </motion.div>
  );
}
