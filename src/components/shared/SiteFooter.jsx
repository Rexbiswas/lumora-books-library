"use client";

import { useEffect, useRef } from "react";
import { ArrowUp } from "lucide-react";
import {
  useIsTouchDevice,
  usePrefersReducedMotion,
} from "@/lib/animation";

const GRAIN_DATA_URI =
  "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 180 180' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='g'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='1.35' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix type='saturate' values='0'/%3E%3CfeComponentTransfer%3E%3CfeFuncR type='linear' slope='1.8' intercept='-0.28'/%3E%3CfeFuncG type='linear' slope='1.8' intercept='-0.28'/%3E%3CfeFuncB type='linear' slope='1.8' intercept='-0.28'/%3E%3CfeFuncA type='discrete' tableValues='1'/%3E%3C/feComponentTransfer%3E%3C/filter%3E%3Crect width='100%25' height='100%25' fill='%232e2e2c'/%3E%3Crect width='100%25' height='100%25' filter='url(%23g)' opacity='0.65'/%3E%3C/svg%3E\")";

export default function SiteFooter() {
  const footerRef = useRef(null);
  const wordmarkRef = useRef(null);
  const rafRef = useRef(null);
  const stateRef = useRef({
    targetX: 0,
    targetY: 0,
    currentX: 0,
    currentY: 0,
    active: false,
  });

  const isTouch = useIsTouchDevice();
  const reducedMotion = usePrefersReducedMotion();
  const enableSpotlight = !isTouch && !reducedMotion;

  useEffect(() => {
    const footerEl = footerRef.current;
    const wordmarkEl = wordmarkRef.current;
    if (!footerEl || !wordmarkEl || !enableSpotlight) return;

    const rect = wordmarkEl.getBoundingClientRect();
    const initX = rect.width * 0.5;
    const initY = rect.height * 0.5;
    stateRef.current.targetX = initX;
    stateRef.current.targetY = initY;
    stateRef.current.currentX = initX;
    stateRef.current.currentY = initY;

    wordmarkEl.style.setProperty("--spot-x", `${initX}px`);
    wordmarkEl.style.setProperty("--spot-y", `${initY}px`);
    wordmarkEl.style.setProperty("--spot-opacity", "0");

    const tick = () => {
      const s = stateRef.current;
      const lerp = 0.16;
      s.currentX += (s.targetX - s.currentX) * lerp;
      s.currentY += (s.targetY - s.currentY) * lerp;

      wordmarkEl.style.setProperty("--spot-x", `${s.currentX.toFixed(1)}px`);
      wordmarkEl.style.setProperty("--spot-y", `${s.currentY.toFixed(1)}px`);

      const settled =
        !s.active &&
        Math.abs(s.targetX - s.currentX) < 0.25 &&
        Math.abs(s.targetY - s.currentY) < 0.25;

      if (!settled) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        rafRef.current = null;
      }
    };

    const startLoop = () => {
      if (rafRef.current === null) {
        rafRef.current = requestAnimationFrame(tick);
      }
    };

    const updateTargetFromEvent = (e) => {
      const bounds = wordmarkEl.getBoundingClientRect();
      if (!bounds.width || !bounds.height) return;
      stateRef.current.targetX = e.clientX - bounds.left;
      stateRef.current.targetY = e.clientY - bounds.top;
    };

    const handlePointerEnter = (e) => {
      updateTargetFromEvent(e);
      stateRef.current.active = true;
      stateRef.current.currentX = stateRef.current.targetX;
      stateRef.current.currentY = stateRef.current.targetY;
      wordmarkEl.style.setProperty("--spot-opacity", "1");
      startLoop();
    };

    const handlePointerMove = (e) => {
      updateTargetFromEvent(e);
      if (!stateRef.current.active) {
        stateRef.current.active = true;
        wordmarkEl.style.setProperty("--spot-opacity", "1");
      }
      startLoop();
    };

    const handlePointerLeave = () => {
      stateRef.current.active = false;
      wordmarkEl.style.setProperty("--spot-opacity", "0");
      startLoop();
    };

    footerEl.addEventListener("pointerenter", handlePointerEnter);
    footerEl.addEventListener("pointermove", handlePointerMove);
    footerEl.addEventListener("pointerleave", handlePointerLeave);

    return () => {
      footerEl.removeEventListener("pointerenter", handlePointerEnter);
      footerEl.removeEventListener("pointermove", handlePointerMove);
      footerEl.removeEventListener("pointerleave", handlePointerLeave);
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [enableSpotlight]);

  const handleBackToTop = () => {
    if (window.__lenis && !reducedMotion) {
      window.__lenis.scrollTo(0, { duration: 1.15 });
    } else {
      window.scrollTo({
        top: 0,
        behavior: reducedMotion ? "auto" : "smooth",
      });
    }
  };

  const spotlightMask = enableSpotlight
    ? "radial-gradient(clamp(220px, 28vw, 440px) circle at var(--spot-x, 50%) var(--spot-y, 50%), rgba(0,0,0,1) 0%, rgba(0,0,0,0.72) 34%, rgba(0,0,0,0.16) 64%, rgba(0,0,0,0) 82%)"
    : "radial-gradient(ellipse 78% 88% at 50% 50%, rgba(0,0,0,0.95) 0%, rgba(0,0,0,0.42) 55%, rgba(0,0,0,0) 88%)";

  return (
    <footer
      ref={footerRef}
      className="relative w-full min-h-[55svh] sm:min-h-[68svh] flex flex-col justify-end bg-near-black text-ivory overflow-hidden pt-20 sm:pt-28 pb-6 sm:pb-8 px-3 sm:px-6 md:px-10 select-none"
    >
      {/* Edge-to-Edge Giant Hover-Only Grainy Wordmark */}
      <div
        ref={wordmarkRef}
        aria-hidden="true"
        className="relative w-full py-2 flex items-center justify-center overflow-hidden"
      >
        {/* Invisible height spacer so nothing shows outside spotlight */}
        <div className="w-full text-center font-sans font-bold uppercase tracking-[-0.03em] leading-[0.82] text-[clamp(4.2rem,22vw,23rem)] text-transparent">
          LUMORA
        </div>

        {/* Hover-Revealed Grainy Text (clipped strictly to letterforms) */}
        <div
          className="pointer-events-none absolute inset-0 flex items-center justify-center transition-opacity duration-300 ease-out"
          style={{
            opacity: enableSpotlight ? "var(--spot-opacity, 0)" : 0.65,
            maskImage: spotlightMask,
            WebkitMaskImage: spotlightMask,
          }}
        >
          <div
            className="w-full text-center font-sans font-bold uppercase tracking-[-0.03em] leading-[0.82] text-[clamp(4.2rem,22vw,23rem)] text-transparent bg-clip-text"
            style={{
              backgroundImage: `${GRAIN_DATA_URI}, linear-gradient(180deg, rgba(226,232,240,0.88) 0%, rgba(148,163,184,0.62) 55%, rgba(71,85,105,0.45) 100%)`,
              backgroundRepeat: "repeat, no-repeat",
              backgroundSize: "128px 128px, 100% 100%",
            }}
          >
            LUMORA
          </div>
        </div>
      </div>

      {/* Minimal Bottom Bar */}
      <div className="relative z-10 mt-5 sm:mt-8 pt-4 flex items-center justify-between font-sans text-[9px] sm:text-[10px] uppercase tracking-[0.18em] sm:tracking-[0.2em] text-ivory/35">
        <span>© {new Date().getFullYear()} Lumora</span>
        <span>Authored By Rishi Biswas</span>
        <button
          type="button"
          onClick={handleBackToTop}
          aria-label="Back to top"
          className="group inline-flex items-center gap-2 text-ivory/50 hover:text-ivory transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ivory rounded-sm"
        >
          <span>Back to top</span>
          <ArrowUp
            size={12}
            className="group-hover:-translate-y-0.5 transition-transform duration-300"
          />
        </button>
      </div>
    </footer>
  );
}
