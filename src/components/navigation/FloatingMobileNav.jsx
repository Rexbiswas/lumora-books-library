"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Bookmark,
  BookOpen,
  Compass,
  Home,
  LayoutGrid,
  Library,
  ShoppingBag,
  User,
  X,
} from "lucide-react";
import { useLumora } from "@/context/LumoraContext";
import {
  MOTION_EASE,
  useIsHydrated,
  usePrefersReducedMotion,
} from "@/lib/animation";

const SHEET_NAV_ITEMS = [
  { label: "Home", href: "/", icon: Home },
  { label: "Archive", href: "/archive", icon: Library },
  { label: "Journal", href: "/journal", icon: BookOpen },
  { label: "World", href: "/literary-world", icon: Compass },
];

export default function FloatingMobileNav() {
  const isHydrated = useIsHydrated();
  const reducedMotion = usePrefersReducedMotion();
  const pathname = usePathname();
  const { openOverlay, activeOverlay, cartCount, savedCount, toast, isIntroBlocking } = useLumora();

  const [sheetOpenPath, setSheetOpenPath] = useState(null);
  const [isScrolled, setIsScrolled] = useState(false);
  const sheetOpen = sheetOpenPath === pathname;

  const navRef = useRef(null);
  const menuButtonRef = useRef(null);
  const closeButtonRef = useRef(null);
  const wasSheetOpenRef = useRef(false);

  const shouldHideCapsule =
    Boolean(toast) || Boolean(activeOverlay) || isIntroBlocking;

  // Lightweight scroll threshold check for mobile top-left logo circular pill
  useEffect(() => {
    if (typeof window === "undefined") return;
    const onScroll = () => {
      const scrolled = window.scrollY > 24;
      setIsScrolled((prev) => (prev === scrolled ? prev : scrolled));
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // If focus is inside the floating capsule when a toast/overlay appears, blur it cleanly
  useEffect(() => {
    if (!shouldHideCapsule || typeof document === "undefined") return;
    const activeEl = document.activeElement;
    if (activeEl && navRef.current?.contains(activeEl)) {
      activeEl.blur();
    }
  }, [shouldHideCapsule]);

  // Close bottom sheet on Escape key
  useEffect(() => {
    if (!sheetOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        setSheetOpenPath(null);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [sheetOpen]);

  // Focus management for bottom sheet
  useEffect(() => {
    if (sheetOpen) {
      wasSheetOpenRef.current = true;
      const timer = setTimeout(() => {
        closeButtonRef.current?.focus();
      }, 60);
      return () => clearTimeout(timer);
    } else if (wasSheetOpenRef.current) {
      wasSheetOpenRef.current = false;
      menuButtonRef.current?.focus();
    }
  }, [sheetOpen]);

  // Lock body scroll & Lenis while bottom sheet is open
  useEffect(() => {
    if (typeof document === "undefined") return;
    if (sheetOpen) {
      document.documentElement.classList.add("lenis-stopped");
      document.body.style.overflow = "hidden";
      window.__lenis?.stop();
    } else if (!activeOverlay) {
      document.documentElement.classList.remove("lenis-stopped");
      document.body.style.overflow = "";
      window.__lenis?.start();
    }

    return () => {
      if (sheetOpen && !activeOverlay) {
        document.documentElement.classList.remove("lenis-stopped");
        document.body.style.overflow = "";
        window.__lenis?.start();
      }
    };
  }, [sheetOpen, activeOverlay]);

  if (!isHydrated) return null;

  const toggleSheet = () => {
    setSheetOpenPath((prev) => (prev === pathname ? null : pathname));
  };

  const closeSheet = () => {
    setSheetOpenPath(null);
  };

  return (
    <>
      {/* Mobile Top Bar: Brand Mark (Left) & Saved Books Bookmark (Right) */}
      <AnimatePresence>
        {!isIntroBlocking && !activeOverlay && (
          <motion.div
            initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -16 }}
            transition={{
              duration: reducedMotion ? 0.14 : 0.34,
              ease: MOTION_EASE.luxury,
            }}
            style={{ top: "max(0.85rem, env(safe-area-inset-top))" }}
            className="fixed inset-x-0 z-50 px-4 flex items-center justify-between pointer-events-none md:hidden"
          >
            {/* Left: Lumora Brand Mark (circular background appears while scrolling) */}
            <Link
              href="/"
              onClick={closeSheet}
              aria-label="Lumora Home"
              className={`pointer-events-auto w-9 h-9 rounded-full flex items-center justify-center active:scale-95 transition-all duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-near-black ${
                isScrolled
                  ? "bg-white/95 border border-near-black/15 shadow-sm"
                  : "bg-transparent border border-transparent"
              }`}
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 100 100"
                className="w-6 h-6"
                aria-hidden="true"
              >
                <path
                  d="M25 70 C 25 70, 45 75, 50 50 C 55 75, 75 70, 75 70"
                  fill="none"
                  stroke="#1c1c1c"
                  strokeWidth="6"
                  strokeLinecap="round"
                />
                <path
                  d="M25 35 C 25 35, 45 40, 50 15 C 55 40, 75 35, 75 35"
                  fill="none"
                  stroke="#1c1c1c"
                  strokeWidth="6"
                  strokeLinecap="round"
                />
                <line
                  x1="50"
                  y1="15"
                  x2="50"
                  y2="85"
                  stroke="#1c1c1c"
                  strokeWidth="6"
                  strokeLinecap="round"
                />
                <circle cx="75" cy="25" r="4" fill="#1c1c1c" />
              </svg>
            </Link>

            {/* Right: Saved Books Bookmark */}
            <motion.button
              type="button"
              onClick={() => {
                closeSheet();
                openOverlay("saved");
              }}
              whileTap={reducedMotion ? undefined : { scale: 0.92 }}
              aria-label={
                savedCount > 0
                  ? `Open saved books (${savedCount} saved)`
                  : "Open saved books"
              }
              className="pointer-events-auto relative w-9 h-9 rounded-full bg-white/95 border border-near-black/15 text-near-black shadow-sm flex items-center justify-center hover:bg-white transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-near-black"
            >
              <Bookmark
                size={18}
                strokeWidth={1.6}
                className={savedCount > 0 ? "fill-near-black" : ""}
              />
              {savedCount > 0 && (
                <span
                  aria-hidden="true"
                  className="absolute -top-1 -right-1 min-w-[17px] h-[17px] px-1 rounded-full bg-near-black text-ivory font-sans text-[9px] font-semibold flex items-center justify-center shadow-sm"
                >
                  {savedCount}
                </span>
              )}
            </motion.button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Frosted Glass Floating Mobile Capsule (320px - 767px) */}
      <AnimatePresence>
        {!shouldHideCapsule && (
          <motion.div
            ref={navRef}
            initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 28, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 28, scale: 0.96 }}
            transition={{
              duration: reducedMotion ? 0.14 : 0.34,
              ease: MOTION_EASE.luxury,
            }}
            style={{ bottom: "max(1.1rem, env(safe-area-inset-bottom))" }}
            className="fixed inset-x-0 z-[90] flex justify-center pointer-events-none md:hidden"
          >
            <nav
              aria-label="Mobile navigation"
              style={{
                backdropFilter: "blur(12px)",
                WebkitBackdropFilter: "blur(12px)",
              }}
              className="pointer-events-auto relative w-[272px] max-w-[88vw] h-[56px] rounded-full bg-[rgba(26,26,25,0.92)] supports-[backdrop-filter]:bg-[rgba(26,26,25,0.78)] border border-white/15 shadow-[0_14px_32px_rgba(0,0,0,0.4),inset_0_1px_0_rgba(255,255,255,0.14)] px-3 grid grid-cols-3 items-center"
            >
              {/* Left: Profile */}
              <div className="flex items-center justify-center">
                <motion.button
                  type="button"
                  onClick={() => {
                    closeSheet();
                    openOverlay("profile");
                  }}
                  whileTap={reducedMotion ? undefined : { scale: 0.92 }}
                  aria-label="Open profile"
                  className="w-11 h-11 rounded-full flex items-center justify-center text-ivory/85 hover:text-ivory hover:bg-white/10 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e6dfd3]"
                >
                  <User size={20} strokeWidth={1.6} />
                </motion.button>
              </div>

              {/* Center: Elevated Protruding Circular Orb */}
              <div className="flex items-center justify-center">
                <motion.button
                  ref={menuButtonRef}
                  type="button"
                  onClick={toggleSheet}
                  whileTap={reducedMotion ? undefined : { scale: 0.93 }}
                  aria-expanded={sheetOpen}
                  aria-controls="lumora-mobile-sheet"
                  aria-label={sheetOpen ? "Close navigation menu" : "Open navigation menu"}
                  className={`relative -my-2 w-[66px] h-[66px] rounded-full flex items-center justify-center transition-colors border shadow-[0_10px_24px_rgba(0,0,0,0.45),inset_0_1px_0_rgba(255,255,255,0.2)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e6dfd3] ${
                    sheetOpen
                      ? "bg-[#e6dfd3] text-[#111111] border-white/40"
                      : "bg-[rgba(46,46,43,0.96)] text-ivory border-white/25 hover:bg-[rgba(62,62,58,0.96)]"
                  }`}
                >
                  {/* Concentric inner frosted ring */}
                  <span
                    aria-hidden="true"
                    className={`pointer-events-none absolute inset-[5px] rounded-full border ${
                      sheetOpen ? "border-black/15" : "border-white/25"
                    }`}
                  />
                  <motion.span
                    key={sheetOpen ? "close-icon" : "menu-icon"}
                    initial={reducedMotion ? false : { rotate: -45, opacity: 0 }}
                    animate={{ rotate: 0, opacity: 1 }}
                    transition={{ duration: 0.2 }}
                    className="relative flex items-center justify-center"
                  >
                    {sheetOpen ? (
                      <X size={21} strokeWidth={1.7} />
                    ) : (
                      <LayoutGrid size={21} strokeWidth={1.6} />
                    )}
                  </motion.span>
                </motion.button>
              </div>

              {/* Right: Cart */}
              <div className="flex items-center justify-center">
                <motion.button
                  type="button"
                  onClick={() => {
                    closeSheet();
                    openOverlay("cart");
                  }}
                  whileTap={reducedMotion ? undefined : { scale: 0.92 }}
                  aria-label={
                    cartCount > 0
                      ? `Open shopping cart (${cartCount} items)`
                      : "Open shopping cart"
                  }
                  className="relative w-11 h-11 rounded-full flex items-center justify-center text-ivory/85 hover:text-ivory hover:bg-white/10 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e6dfd3]"
                >
                  <ShoppingBag size={20} strokeWidth={1.6} />
                  {cartCount > 0 && (
                    <motion.span
                      key={cartCount}
                      initial={reducedMotion ? false : { scale: 0.6 }}
                      animate={{ scale: 1 }}
                      aria-hidden="true"
                      className="absolute top-1.5 right-1.5 min-w-[16px] h-[16px] px-1 rounded-full bg-[#e6dfd3] text-[#111111] font-sans text-[9px] font-bold flex items-center justify-center shadow-sm"
                    >
                      {cartCount}
                    </motion.span>
                  )}
                </motion.button>
              </div>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Premium Animated Bottom Sheet */}
      <AnimatePresence>
        {sheetOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: reducedMotion ? 0.12 : 0.28 }}
              onClick={closeSheet}
              aria-hidden="true"
              className="fixed inset-0 z-[95] bg-black/50 md:hidden"
            />

            {/* Sheet Panel */}
            <motion.div
              id="lumora-mobile-sheet"
              role="dialog"
              aria-modal="true"
              aria-label="Mobile site navigation"
              initial={reducedMotion ? { opacity: 0 } : { y: "100%" }}
              animate={reducedMotion ? { opacity: 1 } : { y: 0 }}
              exit={reducedMotion ? { opacity: 0 } : { y: "100%" }}
              transition={
                reducedMotion
                  ? { duration: 0.14 }
                  : { type: "spring", stiffness: 360, damping: 34 }
              }
              drag={reducedMotion ? false : "y"}
              dragConstraints={{ top: 0, bottom: 0 }}
              dragElastic={{ top: 0, bottom: 0.35 }}
              onDragEnd={(_, info) => {
                if (info.offset.y > 80 || info.velocity.y > 400) {
                  closeSheet();
                }
              }}
              style={{
                backdropFilter: "blur(12px)",
                WebkitBackdropFilter: "blur(12px)",
                paddingBottom: "max(1.5rem, env(safe-area-inset-bottom))",
              }}
              className="fixed inset-x-0 bottom-0 z-[100] md:hidden max-h-[70dvh] overflow-y-auto overscroll-contain rounded-t-[28px] bg-[rgba(26,26,25,0.94)] supports-[backdrop-filter]:bg-[rgba(26,26,25,0.84)] text-ivory border-t border-white/15 shadow-[0_-20px_48px_rgba(0,0,0,0.5),inset_0_1px_0_rgba(255,255,255,0.14)] px-5 pt-3"
            >
              {/* Top Drag Handle & Compact Close Button */}
              <div className="relative flex items-center justify-center mb-4 pt-0.5">
                <div className="w-9 h-1 rounded-full bg-white/30" />
                <button
                  ref={closeButtonRef}
                  type="button"
                  onClick={closeSheet}
                  aria-label="Close navigation sheet"
                  className="absolute right-0 top-0 w-8 h-8 rounded-full bg-white/12 text-ivory/85 flex items-center justify-center hover:bg-white/20 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e6dfd3]"
                >
                  <X size={15} strokeWidth={1.7} />
                </button>
              </div>

              {/* Navigation Links */}
              <nav aria-label="Primary mobile destinations" className="mt-2">
                <ul className="divide-y divide-white/[0.08]">
                  {SHEET_NAV_ITEMS.map((item, idx) => {
                    const Icon = item.icon;
                    const isActive = pathname === item.href;

                    return (
                      <motion.li
                        key={item.href}
                        initial={reducedMotion ? false : { opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{
                          duration: 0.28,
                          delay: reducedMotion ? 0 : 0.04 + idx * 0.04,
                          ease: MOTION_EASE.luxury,
                        }}
                        className="py-1 first:pt-0 last:pb-0"
                      >
                        <Link
                          href={item.href}
                          onClick={closeSheet}
                          aria-current={isActive ? "page" : undefined}
                          className={`flex items-center gap-3.5 px-3.5 py-3 rounded-xl transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e6dfd3] ${
                            isActive
                              ? "bg-white/[0.11] border border-white/15 text-ivory"
                              : "border border-transparent text-ivory/80 hover:bg-white/[0.06] hover:text-ivory"
                          }`}
                        >
                          <Icon
                            size={18}
                            strokeWidth={1.6}
                            className={isActive ? "text-ivory" : "text-ivory/75"}
                          />
                          <span className="font-sans text-[15px] tracking-wide font-normal">
                            {item.label}
                          </span>
                        </Link>
                      </motion.li>
                    );
                  })}
                </ul>
              </nav>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
