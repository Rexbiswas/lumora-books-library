"use client";

import { useSyncExternalStore } from "react";
import { useMotionValue, useSpring } from "framer-motion";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import SplitType from "split-type";

let scrollTriggerRegistered = false;

/**
 * Registers GSAP ScrollTrigger once on the client.
 */
export function ensureScrollTrigger() {
  if (typeof window === "undefined") return;
  if (!scrollTriggerRegistered) {
    gsap.registerPlugin(ScrollTrigger);
    scrollTriggerRegistered = true;
  }
}

/**
 * Returns true if the user has requested reduced motion.
 */
export function prefersReducedMotion() {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return false;
  }
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function subscribeReducedMotion(callback) {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return () => {};
  }
  const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  mediaQuery.addEventListener("change", callback);
  return () => mediaQuery.removeEventListener("change", callback);
}

/**
 * Reactive hook tracking the user's prefers-reduced-motion setting.
 */
export function usePrefersReducedMotion() {
  return useSyncExternalStore(
    subscribeReducedMotion,
    prefersReducedMotion,
    () => false
  );
}

export function isTouchDevice() {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return false;
  }
  return window.matchMedia("(pointer: coarse)").matches;
}

function subscribeTouchDevice(callback) {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return () => {};
  }
  const mediaQuery = window.matchMedia("(pointer: coarse)");
  mediaQuery.addEventListener("change", callback);
  return () => mediaQuery.removeEventListener("change", callback);
}

/**
 * Reactive hook tracking whether the primary pointer is coarse (touch).
 */
export function useIsTouchDevice() {
  return useSyncExternalStore(
    subscribeTouchDevice,
    isTouchDevice,
    () => false
  );
}

function subscribeNoop() {
  return () => {};
}

/**
 * Hydration-safe hook that returns true on the client without setState-in-effect.
 */
export function useIsHydrated() {
  return useSyncExternalStore(
    subscribeNoop,
    () => true,
    () => false
  );
}

/**
 * Resolves once document fonts are ready (or immediately if unsupported).
 */
export async function waitForFontsReady() {
  if (typeof document === "undefined" || !document.fonts?.ready) return;
  try {
    await document.fonts.ready;
  } catch {
    // Ignore font readiness errors so animations still initialize
  }
}

/**
 * Creates a SplitType instance scoped to a container element.
 * Returns null if the target element is missing.
 */
export function createScopedSplitText(container, selector, options) {
  if (!container) return null;
  const target = typeof selector === "string" ? container.querySelector(selector) : selector;
  if (!target) return null;
  return new SplitType(target, options);
}

export const MOTION_EASE = {
  luxury: [0.16, 1, 0.3, 1],
  curtain: [0.76, 0, 0.24, 1],
};

const MAGNETIC_SPRING = { stiffness: 320, damping: 24, mass: 0.3 };

/**
 * Provides restrained magnetic pointer displacement using MotionValues
 * without triggering React re-renders.
 */
export function useMagnetic(enabled, { maxX = 4, maxY = 3 } = {}) {
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const x = useSpring(rawX, MAGNETIC_SPRING);
  const y = useSpring(rawY, MAGNETIC_SPRING);

  const onMouseMove = (e) => {
    if (!enabled || !(e.currentTarget instanceof Element)) return;
    const rect = e.currentTarget.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const normX = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    const normY = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    rawX.set(normX * maxX);
    rawY.set(normY * maxY);
  };

  const onMouseLeave = () => {
    rawX.set(0);
    rawY.set(0);
  };

  return {
    style: enabled ? { x, y } : undefined,
    onMouseMove,
    onMouseLeave,
  };
}

const bookTintCache = new Map();

/**
 * Extracts a restrained, atmospheric RGB tint from an image URL using an
 * offscreen 16x16 canvas. Results are cached; CORS or load errors safely
 * resolve to null.
 */
export function extractDominantBookTint(imageUrl) {
  if (typeof window === "undefined" || !imageUrl) {
    return Promise.resolve(null);
  }
  if (bookTintCache.has(imageUrl)) {
    return Promise.resolve(bookTintCache.get(imageUrl));
  }

  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = "anonymous";

    img.onload = () => {
      try {
        const canvas = document.createElement("canvas");
        canvas.width = 16;
        canvas.height = 16;
        const ctx = canvas.getContext("2d", { willReadFrequently: true });
        if (!ctx) {
          bookTintCache.set(imageUrl, null);
          resolve(null);
          return;
        }

        ctx.drawImage(img, 0, 0, 16, 16);
        const { data } = ctx.getImageData(0, 0, 16, 16);

        let rSum = 0;
        let gSum = 0;
        let bSum = 0;
        let weightSum = 0;

        for (let i = 0; i < data.length; i += 4) {
          const a = data[i + 3];
          if (a < 128) continue;
          const r = data[i];
          const g = data[i + 1];
          const b = data[i + 2];
          const max = Math.max(r, g, b);
          const min = Math.min(r, g, b);
          // Favor mid-tone colors over pure white/black pixels
          const saturation = max === 0 ? 0 : (max - min) / max;
          const luma = (r + g + b) / 3;
          const lumaWeight = luma > 25 && luma < 235 ? 1 : 0.25;
          const weight = (0.4 + saturation * 1.4) * lumaWeight;

          rSum += r * weight;
          gSum += g * weight;
          bSum += b * weight;
          weightSum += weight;
        }

        if (weightSum === 0) {
          bookTintCache.set(imageUrl, null);
          resolve(null);
          return;
        }

        // Soften toward warm cream so backgrounds stay editorial & legible
        const r = Math.round((rSum / weightSum) * 0.65 + 243 * 0.35);
        const g = Math.round((gSum / weightSum) * 0.65 + 239 * 0.35);
        const b = Math.round((bSum / weightSum) * 0.65 + 230 * 0.35);
        const tint = `rgba(${r}, ${g}, ${b}, 0.16)`;

        bookTintCache.set(imageUrl, tint);
        resolve(tint);
      } catch {
        bookTintCache.set(imageUrl, null);
        resolve(null);
      }
    };

    img.onerror = () => {
      bookTintCache.set(imageUrl, null);
      resolve(null);
    };

    img.src = imageUrl;
  });
}

/**
 * Initializes a scoped ScrollTrigger word-stagger reveal for a section's
 * eyebrow, SplitType heading, and optional lead copy.
 * Returns a cleanup function that reverts GSAP context and SplitType instances.
 */
export function setupSectionHeadingReveal(
  sectionEl,
  { eyebrowSelector, headingSelector, leadSelector, start = "top 80%" }
) {
  if (!sectionEl) return () => {};

  let cancelled = false;
  let ctx = null;
  const splits = [];

  async function init() {
    ensureScrollTrigger();
    await waitForFontsReady();
    if (cancelled || !sectionEl) return;

    const eyebrow = eyebrowSelector ? sectionEl.querySelector(eyebrowSelector) : null;
    const heading = headingSelector ? sectionEl.querySelector(headingSelector) : null;
    const lead = leadSelector ? sectionEl.querySelector(leadSelector) : null;

    if (prefersReducedMotion()) {
      ctx = gsap.context(() => {
        const targets = [eyebrow, heading, lead].filter(Boolean);
        if (targets.length) {
          gsap.set(targets, { opacity: 1, y: 0 });
        }
      }, sectionEl);
      return;
    }

    const splitHeading = heading
      ? createScopedSplitText(sectionEl, heading, { types: "words" })
      : null;
    if (splitHeading) splits.push(splitHeading);

    ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: sectionEl,
          start,
          toggleActions: "play none none reverse",
          invalidateOnRefresh: true,
        },
      });

      if (eyebrow) {
        tl.fromTo(
          eyebrow,
          { opacity: 0, y: 12 },
          { opacity: 1, y: 0, duration: 0.55, ease: "power3.out" },
          0
        );
      }

      if (splitHeading?.words?.length) {
        tl.fromTo(
          splitHeading.words,
          { opacity: 0, y: 26 },
          {
            opacity: 1,
            y: 0,
            stagger: 0.06,
            duration: 0.7,
            ease: "power3.out",
          },
          eyebrow ? 0.08 : 0
        );
      }

      if (lead) {
        tl.fromTo(
          lead,
          { opacity: 0, y: 14 },
          { opacity: 1, y: 0, duration: 0.65, ease: "power3.out" },
          0.2
        );
      }
    }, sectionEl);

    ScrollTrigger.refresh();
  }

  init();

  return () => {
    cancelled = true;
    if (ctx) ctx.revert();
    splits.forEach((s) => s.revert());
  };
}

const COVER_TILT_SPRING = { stiffness: 220, damping: 24, mass: 0.4 };

/**
 * Shared Framer Motion 3D cover tilt & inner image parallax hook.
 * Zero React re-renders during pointer movement; auto-disabled when `enabled` is false.
 */
export function useCoverTilt(enabled, { maxTilt = 4, maxParallax = 3.5 } = {}) {
  const rawRotateX = useMotionValue(0);
  const rawRotateY = useMotionValue(0);
  const rawImgX = useMotionValue(0);
  const rawImgY = useMotionValue(0);

  const rotateX = useSpring(rawRotateX, COVER_TILT_SPRING);
  const rotateY = useSpring(rawRotateY, COVER_TILT_SPRING);
  const imgX = useSpring(rawImgX, COVER_TILT_SPRING);
  const imgY = useSpring(rawImgY, COVER_TILT_SPRING);

  const onPointerMove = (e) => {
    if (!enabled || !(e.currentTarget instanceof Element)) return;
    const rect = e.currentTarget.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    const normX = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    const normY = ((e.clientY - rect.top) / rect.height - 0.5) * 2;

    rawRotateY.set(normX * maxTilt);
    rawRotateX.set(-normY * maxTilt);
    rawImgX.set(-normX * maxParallax);
    rawImgY.set(-normY * maxParallax);
  };

  const onPointerLeave = () => {
    rawRotateX.set(0);
    rawRotateY.set(0);
    rawImgX.set(0);
    rawImgY.set(0);
  };

  return {
    cardStyle: enabled
      ? { rotateX, rotateY, transformStyle: "preserve-3d" }
      : undefined,
    imgStyle: enabled ? { x: imgX, y: imgY } : undefined,
    onPointerMove,
    onPointerLeave,
  };
}

export const MOTION_PRESETS = {
  pageEntrance: {
    desktop: {
      initial: { opacity: 0, y: 14 },
      animate: { opacity: 1, y: 0 },
      transition: { duration: 0.55, ease: [0.16, 1, 0.3, 1] },
    },
    mobile: {
      initial: { opacity: 0, y: 8 },
      animate: { opacity: 1, y: 0 },
      transition: { duration: 0.38, ease: [0.16, 1, 0.3, 1] },
    },
    reduced: {
      initial: { opacity: 0 },
      animate: { opacity: 1 },
      transition: { duration: 0.14 },
    },
  },
  sectionReveal: {
    initial: { opacity: 0, y: 18 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, amount: 0.15 },
    transition: { duration: 0.6, ease: [0.16, 1, 0.3, 1] },
  },
  editorialImage: {
    initial: { opacity: 0, scale: 1.04 },
    whileInView: { opacity: 1, scale: 1 },
    viewport: { once: true, amount: 0.2 },
    transition: { duration: 0.75, ease: [0.16, 1, 0.3, 1] },
  },
  cardStaggerDelay: (index, step = 0.05, max = 0.35) =>
    Math.min(index * step, max),
};

export function refreshScrollTriggersSafely() {
  if (typeof window === "undefined") return;
  requestAnimationFrame(() => {
    try {
      ensureScrollTrigger();
      ScrollTrigger.refresh();
    } catch {
      // Ignore if ScrollTrigger is not active on the current route
    }
  });
}
