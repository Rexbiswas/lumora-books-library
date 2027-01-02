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
  const {
    openOverlay,
    activeOverlay,
    cartCount,
    savedCount,
    toast,
    isIntroBlocking,
  } = useLumora();

  const [sheetOpenPath, setSheetOpenPath] = useState(null);
  const [isScrolled, setIsScrolled] = useState(false);
  const sheetOpen = sheetOpenPath === pathname;

  const navRef = useRef(null);
  const menuButtonRef = useRef(null);
  const closeButtonRef = useRef(null);
  const wasSheetOpenRef = useRef(false);

  const shouldHideCapsule =
    Boolean(toast) || Boolean(activeOverlay) || isIntroBlocking;

  // Derive active tab inside the pill from overlay & current route
  const activePillTab =
    activeOverlay === "profile" || pathname === "/profile"
      ? "profile"
      : activeOverlay === "cart"
        ? "cart"
        : "menu";

  const isBookmarkFilled = savedCount > 0 || activeOverlay === "saved" || pathname === "/saved-books";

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

  // Blur focused capsule controls if hidden by toast/overlay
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

  const lensTransition = reducedMotion
    ? { duration: 0 }
    : { type: "spring", stiffness: 380, damping: 30 };

  return (
    <>
      {/* Minimal Top-Left Brand Link on Mobile */}
      <AnimatePresence>
        {!isIntroBlocking && !activeOverlay && (
          <motion.div
            initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -12 }}
            transition={{
              duration: reducedMotion ? 0.14 : 0.3,
              ease: MOTION_EASE.luxury,
            }}
            style={{ top: "max(0.85rem, env(safe-area-inset-top))" }}
            className="fixed left-4 z-50 md:hidden"
          >
            <Link
              href="/"
              onClick={closeSheet}
              aria-label="Lumora Home"
              className={`w-9 h-9 rounded-full flex items-center justify-center active:scale-95 transition-all duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-near-black ${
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
          </motion.div>
        )}
      </AnimatePresence>

      {/* Apple-Style Frosted Glass Floating Mobile Bar (320px - 767px) */}
      <AnimatePresence>
        {!shouldHideCapsule && (
          <motion.div
            ref={navRef}
            initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 24, scale: 0.96 }}
            transition={{
              duration: reducedMotion ? 0.14 : 0.32,
              ease: MOTION_EASE.luxury,
            }}
            style={{ bottom: "calc(28px + env(safe-area-inset-bottom))" }}
            className="fixed inset-x-0 z-[90] flex items-center justify-center gap-3 px-4 pointer-events-none md:hidden"
          >
            {/* Primary 3-Tab Frosted Glass Pill */}
            <nav
              aria-label="Mobile navigation"
              className="pointer-events-auto lumora-apple-glass rounded-full p-[3px] flex items-center"
            >
              {/* Left: Profile */}
              <motion.button
                type="button"
                onClick={() => {
                  closeSheet();
                  openOverlay("profile");
                }}
                whileTap={reducedMotion ? undefined : { scale: 0.86 }}
                aria-label="Open profile"
                aria-current={pathname === "/profile" ? "page" : undefined}
                className="relative w-[72px] h-[56px] rounded-full flex items-center justify-center text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                {activePillTab === "profile" && (
                  <motion.span
                    layoutId="mobile-nav-lens"
                    transition={lensTransition}
                    aria-hidden="true"
                    className="absolute inset-0 rounded-full bg-white/20 border border-white/25 shadow-[inset_0_1px_0_rgba(255,255,255,0.3)]"
                  />
                )}
                <User size={24} strokeWidth={1.7} className="relative z-10" />
              </motion.button>

              {/* Center: Menu */}
              <motion.button
                ref={menuButtonRef}
                type="button"
                onClick={toggleSheet}
                whileTap={reducedMotion ? undefined : { scale: 0.86 }}
                aria-expanded={sheetOpen}
                aria-controls="lumora-mobile-sheet"
                aria-label={sheetOpen ? "Close navigation menu" : "Open navigation menu"}
                className="relative w-[72px] h-[56px] rounded-full flex items-center justify-center text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                {activePillTab === "menu" && (
                  <motion.span
                    layoutId="mobile-nav-lens"
                    transition={lensTransition}
                    aria-hidden="true"
                    className="absolute inset-0 rounded-full bg-white/20 border border-white/25 shadow-[inset_0_1px_0_rgba(255,255,255,0.3)]"
                  />
                )}
                <span className="relative z-10 flex items-center justify-center">
                  {sheetOpen ? (
                    <X size={24} strokeWidth={1.7} />
                  ) : (
                    <LayoutGrid size={24} strokeWidth={1.7} />
                  )}
                </span>
              </motion.button>

              {/* Right: Cart */}
              <motion.button
                type="button"
                onClick={() => {
                  closeSheet();
                  openOverlay("cart");
                }}
                whileTap={reducedMotion ? undefined : { scale: 0.86 }}
                aria-label={
                  cartCount > 0
                    ? `Open shopping cart (${cartCount} items)`
                    : "Open shopping cart"
                }
                className="relative w-[72px] h-[56px] rounded-full flex items-center justify-center text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                {activePillTab === "cart" && (
                  <motion.span
                    layoutId="mobile-nav-lens"
                    transition={lensTransition}
                    aria-hidden="true"
                    className="absolute inset-0 rounded-full bg-white/20 border border-white/25 shadow-[inset_0_1px_0_rgba(255,255,255,0.3)]"
                  />
                )}
                <ShoppingBag size={24} strokeWidth={1.7} className="relative z-10" />
                {cartCount > 0 && (
                  <span
                    aria-hidden="true"
                    className="absolute top-2.5 right-4 z-20 min-w-[16px] h-[16px] px-1 rounded-full bg-white text-[#1c1c22] font-sans text-[9px] font-bold flex items-center justify-center shadow-sm"
                  >
                    {cartCount}
                  </span>
                )}
              </motion.button>
            </nav>

            {/* Separate 64px Circular Glass Bookmark Button (12px to the right) */}
            <motion.button
              type="button"
              onClick={() => {
                closeSheet();
                openOverlay("saved");
              }}
              whileTap={reducedMotion ? undefined : { scale: 0.86 }}
              aria-label={
                savedCount > 0
                  ? `Open saved books (${savedCount} saved)`
                  : "Open saved books"
              }
              aria-pressed={isBookmarkFilled}
              className="pointer-events-auto lumora-apple-glass relative w-[64px] h-[64px] rounded-full flex items-center justify-center text-white shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              <Bookmark
                size={24}
                strokeWidth={1.7}
                className={isBookmarkFilled ? "fill-white" : ""}
              />
              {savedCount > 0 && (
                <span
                  aria-hidden="true"
                  className="absolute top-3 right-3 min-w-[16px] h-[16px] px-1 rounded-full bg-white text-[#1c1c22] font-sans text-[9px] font-bold flex items-center justify-center shadow-sm"
                >
                  {savedCount}
                </span>
              )}
            </motion.button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Frosted Glass Bottom Sheet */}
      <AnimatePresence>
        {sheetOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: reducedMotion ? 0.12 : 0.25 }}
              onClick={closeSheet}
              aria-hidden="true"
              className="fixed inset-0 z-[95] bg-black/45 md:hidden"
            />

            <motion.div
              id="lumora-mobile-sheet"
              role="dialog"
              aria-modal="true"
              aria-label="Mobile site navigation"
              initial={
                reducedMotion
                  ? { opacity: 0 }
                  : { opacity: 0, y: 40, scale: 0.92 }
              }
              animate={
                reducedMotion
                  ? { opacity: 1 }
                  : { opacity: 1, y: 0, scale: 1 }
              }
              exit={
                reducedMotion
                  ? { opacity: 0 }
                  : { opacity: 0, y: 32, scale: 0.94 }
              }
              transition={
                reducedMotion
                  ? { duration: 0.14 }
                  : { type: "spring", stiffness: 340, damping: 30 }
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
                transformOrigin: "50% 100%",
                paddingBottom: "max(1.5rem, env(safe-area-inset-bottom))",
              }}
              className="lumora-apple-glass fixed inset-x-0 bottom-0 z-[100] md:hidden max-h-[70dvh] overflow-y-auto overscroll-contain rounded-t-[28px] border-x-0 border-b-0 text-white px-5 pt-3"
            >
              <div className="relative flex items-center justify-center mb-4 pt-0.5">
                <div className="w-9 h-1 rounded-full bg-white/30" />
                <button
                  ref={closeButtonRef}
                  type="button"
                  onClick={closeSheet}
                  aria-label="Close navigation sheet"
                  className="absolute right-0 top-0 w-8 h-8 rounded-full bg-white/15 text-white flex items-center justify-center hover:bg-white/25 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                >
                  <X size={16} strokeWidth={1.7} />
                </button>
              </div>

              <nav aria-label="Primary mobile destinations" className="mt-2">
                <ul className="divide-y divide-white/10">
                  {SHEET_NAV_ITEMS.map((item, idx) => {
                    const Icon = item.icon;
                    const isActive = pathname === item.href;

                    return (
                      <motion.li
                        key={item.href}
                        initial={reducedMotion ? false : { opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{
                          duration: 0.25,
                          delay: reducedMotion ? 0 : 0.04 + idx * 0.04,
                          ease: MOTION_EASE.luxury,
                        }}
                        className="py-1 first:pt-0 last:pb-0"
                      >
                        <Link
                          href={item.href}
                          onClick={closeSheet}
                          aria-current={isActive ? "page" : undefined}
                          className={`flex items-center gap-3.5 px-3.5 py-3 rounded-xl transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${
                            isActive
                              ? "bg-white/15 border border-white/20 text-white"
                              : "border border-transparent text-white/80 hover:bg-white/10 hover:text-white"
                          }`}
                        >
                          <Icon size={18} strokeWidth={1.7} />
                          <span className="font-sans text-[15px] tracking-wide">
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
