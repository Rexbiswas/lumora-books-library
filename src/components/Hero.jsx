"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  createScopedSplitText,
  ensureScrollTrigger,
  prefersReducedMotion,
  waitForFontsReady,
} from "@/lib/animation";
import { useLumora } from "@/context/LumoraContext";
import HeroBook from "./HeroBook";
import LoadingScreen from "./LoadingScreen";
import PrivacyConsentModal from "./PrivacyConsentModal";

export default function Hero() {
  const { setIsIntroBlocking } = useLumora();
  const containerRef = useRef(null);
  const heroProgressRef = useRef(0);
  const [isLoaded, setIsLoaded] = useState(false);
  const [isConsentResolved, setIsConsentResolved] = useState(false);
  const handleLoadComplete = useCallback(() => setIsLoaded(true), []);
  const handleConsentComplete = useCallback(() => setIsConsentResolved(true), []);
  const isSiteReady = isLoaded && isConsentResolved;

  useEffect(() => {
    setIsIntroBlocking(!isSiteReady);
    return () => setIsIntroBlocking(false);
  }, [isSiteReady, setIsIntroBlocking]);

  useEffect(() => {
    if (!isSiteReady) return;

    let cancelled = false;
    let mm = null;

    async function initHeroAnimations() {
      ensureScrollTrigger();
      await waitForFontsReady();

      if (cancelled || !containerRef.current) return;

      if (prefersReducedMotion()) {
        heroProgressRef.current = 0;
        gsap.set([".story-text-1", ".story-text-2", ".story-text-3"], { opacity: 0 });
        gsap.set(".hero-book-wrapper", { opacity: 1, scale: 1 });
        return;
      }

      mm = gsap.matchMedia();

      mm.add(
        {
          isDesktop: "(min-width: 1024px)",
          isTablet: "(min-width: 768px) and (max-width: 1023px)",
          isMobile: "(max-width: 767px)",
        },
        (context) => {
          const { isDesktop, isTablet, isMobile } = context.conditions;
          const splits = [];

          const splitText1 = createScopedSplitText(containerRef.current, ".story-text-1", { types: "words" });
          const splitText2 = createScopedSplitText(containerRef.current, ".story-text-2", { types: "words" });
          const splitText3 = createScopedSplitText(containerRef.current, ".story-text-3", { types: "chars" });

          if (splitText1) splits.push(splitText1);
          if (splitText2) splits.push(splitText2);
          if (splitText3) splits.push(splitText3);

          const getScrollDistance = () => {
            const vh = window.innerHeight || 800;
            if (isDesktop) return Math.round(Math.min(Math.max(vh * 2.5, 1800), 2500));
            if (isTablet) return Math.round(Math.min(Math.max(vh * 2.0, 1350), 1900));
            return Math.round(Math.min(Math.max(vh * 1.4, 900), 1300));
          };

          const ctx = gsap.context(() => {
            // Stage A: Initial controlled entrance on 3D book wrapper
            gsap.fromTo(
              ".hero-book-wrapper",
              { opacity: 0, scale: 0.94 },
              { opacity: 1, scale: 1, duration: 0.95, ease: "power3.out", overwrite: "auto" }
            );

            // Initial states for scroll-driven story layers
            gsap.set(".hero-scroll-indicator", { opacity: 1, y: 0 });
            gsap.set([".story-text-1", ".story-text-2", ".story-text-3"], {
              opacity: 0,
              y: 0,
              scale: 1,
            });
            if (splitText1?.words?.length) {
              gsap.set(splitText1.words, { opacity: 0, y: 48 });
            }
            if (splitText2?.words?.length) {
              gsap.set(splitText2.words, { opacity: 0, y: 48 });
            }
            if (splitText3?.chars?.length) {
              gsap.set(splitText3.chars, { opacity: 0, y: 36, scale: 0.92 });
            }

            const tl = gsap.timeline({
              scrollTrigger: {
                trigger: containerRef.current,
                start: "top top",
                end: () => `+=${getScrollDistance()}`,
                scrub: 1,
                pin: true,
                anticipatePin: 1,
                invalidateOnRefresh: true,
                onUpdate: (self) => {
                  heroProgressRef.current = self.progress;
                },
              },
            });

            // Scroll indicator fades out early
            tl.to(".hero-scroll-indicator", {
              opacity: 0,
              y: 12,
              duration: 1.0,
              ease: "power2.out",
            }, 0.3);

            // Stage D: Story layers sequence cleanly above the 3D book
            // "EVERY BOOK HOLDS A WORLD."
            tl.set(".story-text-1", { opacity: 1 }, isMobile ? 2.2 : 2.6);
            if (splitText1?.words?.length) {
              tl.to(splitText1.words, {
                opacity: 1,
                y: 0,
                stagger: 0.1,
                duration: 0.9,
                ease: "power3.out",
              }, isMobile ? 2.2 : 2.6);
            }
            tl.to(".story-text-1", {
              opacity: 0,
              y: -40,
              duration: 0.8,
              ease: "power2.inOut",
            }, 4.2);

            // "EVERY PAGE HAS A STORY."
            tl.set(".story-text-2", { opacity: 1 }, 6.0);
            if (splitText2?.words?.length) {
              tl.to(splitText2.words, {
                opacity: 1,
                y: 0,
                stagger: 0.1,
                duration: 0.9,
                ease: "power3.out",
              }, 6.0);
            }
            tl.to(".story-text-2", {
              opacity: 0,
              y: -40,
              duration: 0.8,
              ease: "power2.inOut",
            }, 6.9);

            // "TURN THE PAGE." character reveal & complete exit before final hero state
            tl.set(".story-text-3", { opacity: 1 }, 7.2);
            if (splitText3?.chars?.length) {
              tl.to(splitText3.chars, {
                opacity: 1,
                y: 0,
                scale: 1,
                stagger: 0.03,
                duration: 0.8,
                ease: "power3.out",
              }, 7.2);
            }
            tl.to(".story-text-3", {
              scale: 1.04,
              duration: 0.6,
              ease: "none",
            }, 7.7);

            // Complete headline exit by ~91% so the 3D book remains visible & focused at 100%
            tl.to(".story-text-3", {
              opacity: 0,
              y: -32,
              duration: 0.9,
              ease: "power2.inOut",
            }, 8.2);

            // Hold final hero state with 3D book visible until pin release (91%–100%)
            tl.to({}, { duration: 0.9 }, 9.1);
          }, containerRef);

          return () => {
            ctx.revert();
            splits.forEach((split) => split.revert());
          };
        }
      );

      ScrollTrigger.refresh();
    }

    initHeroAnimations();

    return () => {
      cancelled = true;
      heroProgressRef.current = 0;
      if (mm) mm.revert();
    };
  }, [isSiteReady]);

  return (
    <>
      <LoadingScreen onComplete={handleLoadComplete} />
      <PrivacyConsentModal
        isReady={isLoaded}
        onComplete={handleConsentComplete}
      />

      {/* Wrapper to prevent React DOM mismatch when GSAP injects pin-spacer */}
      <div className="w-full">
        <section
          ref={containerRef}
          className="relative w-full h-[100svh] min-h-[600px] flex items-center justify-center overflow-hidden bg-[#f8f8f6]"
        >
          {/* Story Text 1 — positioned in upper band above 3D book */}
          <div className="absolute top-24 sm:top-28 md:top-14 inset-x-0 z-30 flex items-start justify-center pointer-events-none px-6">
            <div className="story-text-1 font-serif text-[clamp(1.6rem,3.3vw,3.1rem)] leading-[1.1] tracking-[-0.015em] uppercase text-[#111111] text-center max-w-4xl mx-auto flex flex-col items-center justify-center gap-1.5">
              <span className="block">EVERY BOOK</span>
              <span className="block italic font-light tracking-[0.02em]">HOLDS A WORLD.</span>
            </div>
          </div>

          {/* Story Text 2 — positioned in upper band above 3D book */}
          <div className="absolute top-24 sm:top-28 md:top-14 inset-x-0 z-30 flex items-start justify-center pointer-events-none px-6">
            <div className="story-text-2 font-serif text-[clamp(1.6rem,3.3vw,3.1rem)] leading-[1.1] tracking-[-0.015em] uppercase text-[#111111] text-center max-w-4xl mx-auto flex flex-col items-center justify-center gap-1.5">
              <span className="block">EVERY PAGE</span>
              <span className="block italic font-light tracking-[0.02em]">HAS A STORY.</span>
            </div>
          </div>

          {/* Story Text 3 — positioned in upper band above 3D book */}
          <div className="absolute top-24 sm:top-28 md:top-14 inset-x-0 z-30 flex items-start justify-center pointer-events-none px-6">
            <div className="story-text-3 font-serif text-[clamp(1.85rem,4vw,3.75rem)] leading-[1.06] tracking-[0.12em] uppercase text-[#111111] text-center max-w-4xl mx-auto">
              <span className="block font-bold">TURN THE PAGE.</span>
            </div>
          </div>

          {/* 3D Object — offset below upper headline band and clear of mobile bottom capsule */}
          <div className="hero-book-wrapper absolute inset-x-0 top-[20%] bottom-[9%] sm:bottom-[6%] md:top-[28%] md:bottom-[2%] z-20 pointer-events-none flex items-center justify-center">
            <HeroBook progressRef={heroProgressRef} />
          </div>

          {/* Foreground Interactive Content */}
          <motion.div
            className="absolute inset-0 z-30 w-full max-w-7xl mx-auto px-6 md:px-12 flex flex-col justify-between py-8 pb-10 md:py-12 md:pb-12 pointer-events-none"
            initial={{ opacity: 1 }}
          >
            {/* Top spacer */}
            <div className="flex-1"></div>

            <div className="flex flex-col items-center justify-end w-full pb-2 md:pb-4">
              {/* Center Scroll Indicator */}
              <motion.div
                className="hero-scroll-indicator hidden md:flex flex-col items-center gap-3"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.8, delay: 0.6 }}
              >
                <div className="w-[1px] h-12 bg-near-black/10 overflow-hidden relative">
                  <motion.div
                    className="w-full h-1/2 bg-near-black absolute top-0"
                    animate={{ top: ["-50%", "100%"] }}
                    transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
                  />
                </div>
                <span className="font-sans text-[10px] tracking-[0.3em] text-near-black/50 uppercase">Scroll</span>
              </motion.div>
            </div>
          </motion.div>
        </section>
      </div>
    </>
  );
}
