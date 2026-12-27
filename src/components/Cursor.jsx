"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useMotionValue, useSpring } from "framer-motion";
import { useIsTouchDevice, usePrefersReducedMotion } from "@/lib/animation";

export default function Cursor() {
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const smoothX = useSpring(mouseX, { stiffness: 520, damping: 36, mass: 0.2 });
  const smoothY = useSpring(mouseY, { stiffness: 520, damping: 36, mass: 0.2 });

  const [isPointer, setIsPointer] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const [customText, setCustomText] = useState("");

  const isVisibleRef = useRef(false);
  const lastPointerRef = useRef(false);
  const lastTextRef = useRef("");

  const isTouch = useIsTouchDevice();
  const reducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    if (typeof window === "undefined" || isTouch || reducedMotion) return;

    const moveCursor = (e) => {
      mouseX.set(e.clientX);
      mouseY.set(e.clientY);
      if (!isVisibleRef.current) {
        isVisibleRef.current = true;
        setIsVisible(true);
      }
    };

    const handleMouseLeave = () => {
      if (isVisibleRef.current) {
        isVisibleRef.current = false;
        setIsVisible(false);
      }
    };

    const handleMouseEnter = (e) => {
      if (e.clientX === 0 && e.clientY === 0) return;
      mouseX.set(e.clientX);
      mouseY.set(e.clientY);
      if (!isVisibleRef.current) {
        isVisibleRef.current = true;
        setIsVisible(true);
      }
    };

    const handleElementHover = (e) => {
      const target = e.target;
      if (!(target instanceof Element)) return;

      const customCursorElement = target.closest("[data-cursor]");
      const nextText = (customCursorElement?.getAttribute("data-cursor") || "").trim().toUpperCase();

      if (nextText !== lastTextRef.current) {
        lastTextRef.current = nextText;
        setCustomText(nextText);
      }

      const tag = target.tagName.toLowerCase();
      const nextPointer =
        Boolean(nextText) ||
        tag === "a" ||
        tag === "button" ||
        Boolean(target.closest("a")) ||
        Boolean(target.closest("button")) ||
        window.getComputedStyle(target).cursor === "pointer";

      if (nextPointer !== lastPointerRef.current) {
        lastPointerRef.current = nextPointer;
        setIsPointer(nextPointer);
      }
    };

    window.addEventListener("mousemove", moveCursor, { passive: true });
    document.body.addEventListener("mouseleave", handleMouseLeave);
    document.body.addEventListener("mouseenter", handleMouseEnter);
    window.addEventListener("mouseover", handleElementHover, { passive: true });

    return () => {
      window.removeEventListener("mousemove", moveCursor);
      document.body.removeEventListener("mouseleave", handleMouseLeave);
      document.body.removeEventListener("mouseenter", handleMouseEnter);
      window.removeEventListener("mouseover", handleElementHover);
    };
  }, [mouseX, mouseY, isTouch, reducedMotion]);

  if (isTouch || reducedMotion) return null;

  const hasLabel = Boolean(customText);
  const diameter = hasLabel ? 68 : isPointer ? 36 : 10;

  return (
    <motion.div
      aria-hidden="true"
      className="fixed top-0 left-0 pointer-events-none z-[9999] flex items-center justify-center mix-blend-difference"
      initial={{ opacity: 0 }}
      animate={{ opacity: isVisible ? (hasLabel ? 0.94 : isPointer ? 0.85 : 0.45) : 0 }}
      transition={{ duration: 0.16 }}
      style={{
        x: smoothX,
        y: smoothY,
        translateX: "-50%",
        translateY: "-50%",
      }}
    >
      <motion.div
        className="bg-ivory rounded-full flex items-center justify-center overflow-hidden"
        animate={{ width: diameter, height: diameter }}
        transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
      >
        <AnimatePresence mode="wait">
          {hasLabel && (
            <motion.span
              key={customText}
              initial={{ opacity: 0, scale: 0.85 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.85 }}
              transition={{ duration: 0.15 }}
              className="text-[9.5px] font-sans font-semibold text-near-black uppercase tracking-[0.18em] select-none"
            >
              {customText}
            </motion.span>
          )}
        </AnimatePresence>
      </motion.div>
    </motion.div>
  );
}
