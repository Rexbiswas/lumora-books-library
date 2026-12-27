"use client";

import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { usePrefersReducedMotion, waitForFontsReady } from "@/lib/animation";

// Persists across client-side Next.js route transitions within the same tab,
// while resetting on full page reloads.
let hasShownInitialLoader = false;

const COLUMNS = 10;
const STAIRCASE_EASE = [0.76, 0, 0.24, 1];

const staircaseVariants = {
  initial: { y: "0%" },
  exit: (i) => ({
    y: "-100%",
    transition: {
      duration: 0.72,
      ease: STAIRCASE_EASE,
      delay: 0.04 * i,
    },
  }),
};

export default function LoadingScreen({ onComplete }) {
  const reducedMotion = usePrefersReducedMotion();
  const [isComplete, setIsComplete] = useState(() => hasShownInitialLoader);
  const onCompleteRef = useRef(onComplete);
  const percentRef = useRef(null);
  const barRef = useRef(null);

  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  useEffect(() => {
    if (hasShownInitialLoader || reducedMotion) {
      hasShownInitialLoader = true;
      onCompleteRef.current?.();
      return;
    }

    let cancelled = false;
    let rafId = null;
    let exitTimer = null;
    let revealTimer = null;
    const minDurationMs = 950;
    const maxWaitMs = 2000;
    const startTime = performance.now();
    let assetsReady = false;

    const waitForPageReady = () =>
      new Promise((resolve) => {
        if (typeof document === "undefined" || document.readyState === "complete") {
          resolve();
          return;
        }
        const onLoad = () => {
          window.removeEventListener("load", onLoad);
          resolve();
        };
        window.addEventListener("load", onLoad, { once: true });
      });

    Promise.race([
      Promise.all([waitForFontsReady(), waitForPageReady()]),
      new Promise((resolve) => setTimeout(resolve, maxWaitMs)),
    ]).then(() => {
      assetsReady = true;
    });

    const updateProgressDom = (pct) => {
      if (percentRef.current) {
        percentRef.current.textContent = String(pct);
      }
      if (barRef.current) {
        barRef.current.style.transform = `scaleX(${pct / 100})`;
      }
    };

    const tick = (now) => {
      if (cancelled) return;
      const elapsed = now - startTime;
      const timeRatio = Math.min(elapsed / minDurationMs, 1);
      const eased = 1 - Math.pow(1 - timeRatio, 3);

      // Cap visual progress at 92% until real readiness resolves
      const targetProgress = assetsReady
        ? Math.min(100, Math.round(eased * 100))
        : Math.min(92, Math.round(eased * 92));

      updateProgressDom(targetProgress);

      if (assetsReady && timeRatio >= 1) {
        updateProgressDom(100);
        hasShownInitialLoader = true;
        exitTimer = setTimeout(() => {
          if (cancelled) return;
          setIsComplete(true);
          revealTimer = setTimeout(() => {
            if (!cancelled) {
              onCompleteRef.current?.();
            }
          }, 550);
        }, 180);
        return;
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelled = true;
      if (rafId !== null) cancelAnimationFrame(rafId);
      if (exitTimer) clearTimeout(exitTimer);
      if (revealTimer) clearTimeout(revealTimer);
    };
  }, [reducedMotion]);

  if (reducedMotion) return null;

  return (
    <AnimatePresence>
      {!isComplete && (
        <motion.div
          initial={{ opacity: 1 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 1, transition: { delay: 1.08, duration: 0.05 } }}
          className="fixed inset-0 z-[10000] pointer-events-none flex w-full h-[100dvh] overflow-hidden"
        >
          {/* GPU-Composited Staircase Shutters */}
          {[...Array(COLUMNS)].map((_, i) => (
            <motion.div
              key={i}
              custom={COLUMNS - i - 1}
              variants={staircaseVariants}
              initial="initial"
              exit="exit"
              className="relative h-full bg-[#0a0a0a] flex-1 w-full will-change-transform"
            />
          ))}

          {/* Loader Content */}
          <motion.div
            className="absolute inset-0 flex flex-col justify-between text-[#e6e4d5] z-10 p-8 md:p-12 overflow-hidden"
            exit={{ opacity: 0, transition: { duration: 0.35, ease: "easeOut" } }}
          >
            {/* Top Bar */}
            <div className="w-full flex justify-between items-start font-mono text-[10px] md:text-xs tracking-[0.3em] uppercase">
              <motion.span
                initial={{ opacity: 0, y: -16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.1, ease: STAIRCASE_EASE }}
              >
                Lumora
              </motion.span>
              <motion.span
                initial={{ opacity: 0, y: -16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.18, ease: STAIRCASE_EASE }}
              >
                Experience
              </motion.span>
            </div>

            {/* Center Giant Typography */}
            <div className="flex flex-col items-center justify-center w-full flex-1">
              <div className="overflow-hidden py-4 px-2">
                <motion.h1
                  className="font-serif text-[12vw] md:text-[10vw] leading-none tracking-tight uppercase flex text-center"
                  exit={{
                    y: "-35%",
                    opacity: 0,
                    transition: { duration: 0.45, ease: STAIRCASE_EASE },
                  }}
                >
                  {Array.from("Lumora").map((char, index) => (
                    <motion.span
                      key={index}
                      initial={{ y: "110%", rotateZ: 4 }}
                      animate={{ y: 0, rotateZ: 0 }}
                      transition={{
                        duration: 0.95,
                        ease: STAIRCASE_EASE,
                        delay: index * 0.06,
                      }}
                      className="inline-block origin-bottom-left"
                    >
                      {char}
                    </motion.span>
                  ))}
                </motion.h1>
              </div>
            </div>

            {/* Bottom Bar */}
            <div className="w-full flex justify-between items-end font-sans">
              <motion.div
                className="text-[10px] md:text-xs uppercase tracking-[0.2em] max-w-[150px] md:max-w-[200px] opacity-60 leading-relaxed"
                initial={{ opacity: 0, x: -16 }}
                animate={{ opacity: 0.6, x: 0 }}
                transition={{ duration: 0.8, delay: 0.35, ease: STAIRCASE_EASE }}
              >
                Immersive literary journeys
              </motion.div>

              <div className="text-[12vw] md:text-[8vw] font-light leading-none tracking-tighter tabular-nums flex items-baseline overflow-hidden">
                <motion.div
                  initial={{ y: "100%" }}
                  animate={{ y: 0 }}
                  transition={{ duration: 0.8, delay: 0.2, ease: STAIRCASE_EASE }}
                  className="flex items-baseline"
                >
                  <span ref={percentRef}>0</span>
                  <span className="text-xl md:text-3xl ml-1 md:ml-2 opacity-50 font-sans tracking-normal">
                    %
                  </span>
                </motion.div>
              </div>
            </div>

            {/* GPU-Composited Bottom Progress Bar */}
            <div className="absolute bottom-0 left-0 w-full h-[3px] bg-[#e6e4d5]/10">
              <div
                ref={barRef}
                style={{ transform: "scaleX(0)", transformOrigin: "left center" }}
                className="h-full w-full bg-[#e6e4d5]"
              />
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
