"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useMotionValue, useSpring } from "framer-motion";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { X, ArrowUpRight, Sparkles } from "lucide-react";
import { useLumora } from "@/context/LumoraContext";
import {
  MOTION_EASE,
  useIsTouchDevice,
  useMagnetic,
  usePrefersReducedMotion,
} from "@/lib/animation";
import BookCoverMedia from "@/components/shared/BookCoverMedia";

const PRIMARY_NAV_ITEMS = [
  {
    name: "Home",
    path: "/",
    subtitle: "Editorial Entrance",
    edition: "Vol. I — Introduction",
  },
  {
    name: "Book Archive",
    path: "/archive",
    subtitle: "Complete Digital Catalog",
    edition: "Vol. II — The Stacks",
  },
  {
    name: "Reading Journal",
    path: "/journal",
    subtitle: "Personal Reading Sanctuary",
    edition: "Vol. III — Marginalia",
  },
  {
    name: "Literary World",
    path: "/literary-world",
    subtitle: "Authors, Movements & Honors",
    edition: "Vol. IV — Editorial",
  },
];

const SECONDARY_GROUPS = [
  {
    heading: "Discover",
    links: [
      { label: "Authors", href: "/authors" },
      { label: "New Releases", href: "/new-releases" },
      { label: "Reading Lists", href: "/reading-lists" },
    ],
  },
  {
    heading: "Community",
    links: [
      { label: "Book Clubs", href: "/book-clubs" },
      { label: "Literary Awards", href: "/awards" },
      { label: "Book Quotes", href: "/quotes" },
    ],
  },
];

const CURTAIN_COLUMNS = 6;
const PREVIEW_SPRING = { stiffness: 240, damping: 26, mass: 0.45 };
const TILT_SPRING = { stiffness: 200, damping: 22, mass: 0.4 };

export default function FullscreenMenu({ isOpen, onClose, triggerRef }) {
  const pathname = usePathname();
  const router = useRouter();
  const { savedBooks } = useLumora();
  const isTouch = useIsTouchDevice();
  const reducedMotion = usePrefersReducedMotion();
  const enablePointerPreview = !isTouch && !reducedMotion;

  const [hoveredIndex, setHoveredIndex] = useState(null);
  const [authUser, setAuthUser] = useState(null);
  const dialogRef = useRef(null);
  const closeButtonRef = useRef(null);
  const wasOpenRef = useRef(false);

  const closeMagnet = useMagnetic(enablePointerPreview, { maxX: 5, maxY: 5 });

  const rawPreviewX = useMotionValue(0);
  const rawPreviewY = useMotionValue(0);
  const rawTilt = useMotionValue(0);
  const previewX = useSpring(rawPreviewX, PREVIEW_SPRING);
  const previewY = useSpring(rawPreviewY, PREVIEW_SPRING);
  const previewRotate = useSpring(rawTilt, TILT_SPRING);

  // Sync auth status when menu opens
  useEffect(() => {
    if (!isOpen) return;
    let active = true;
    fetch("/api/auth/me")
      .then((r) => (r.ok ? r.json() : null))
      .then((payload) => {
        if (active) setAuthUser(payload?.data?.user || null);
      })
      .catch(() => {
        if (active) setAuthUser(null);
      });
    return () => {
      active = false;
    };
  }, [isOpen]);

  // Focus management
  useEffect(() => {
    if (isOpen) {
      wasOpenRef.current = true;
      const timer = setTimeout(() => {
        closeButtonRef.current?.focus();
      }, 60);
      return () => clearTimeout(timer);
    } else if (wasOpenRef.current) {
      wasOpenRef.current = false;
      triggerRef?.current?.focus();
    }
  }, [isOpen, triggerRef]);

  // Trap Tab inside modal menu while open
  useEffect(() => {
    if (!isOpen || !dialogRef.current) return;
    const handleTab = (e) => {
      if (e.key !== "Tab" || !dialogRef.current) return;
      const focusables = dialogRef.current.querySelectorAll(
        'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
      );
      if (focusables.length === 0) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    window.addEventListener("keydown", handleTab);
    return () => window.removeEventListener("keydown", handleTab);
  }, [isOpen]);

  const handleContainerMouseMove = (e) => {
    if (!enablePointerPreview) return;
    const clampedX = Math.min(window.innerWidth - 240, e.clientX + 42);
    const clampedY = Math.min(window.innerHeight - 300, Math.max(96, e.clientY - 130));
    const normX = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
    rawPreviewX.set(clampedX);
    rawPreviewY.set(clampedY);
    rawTilt.set(normX * 4 - 1.5);
  };

  const handleLinkSelect = () => {
    setHoveredIndex(null);
    onClose();
  };

  const handleSignOut = async () => {
    await fetch("/api/auth/logout", { method: "POST" }).catch(() => {});
    setAuthUser(null);
    onClose();
    router.refresh();
  };

  const currentRouteIndex = PRIMARY_NAV_ITEMS.findIndex(
    (item) => item.path === pathname
  );
  const activeShowcaseIndex =
    hoveredIndex !== null
      ? hoveredIndex
      : currentRouteIndex >= 0
        ? currentRouteIndex
        : 0;
  const activeItem = PRIMARY_NAV_ITEMS[activeShowcaseIndex];
  const previewBook =
    savedBooks.length > 0
      ? savedBooks[activeShowcaseIndex % savedBooks.length]
      : null;

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          ref={dialogRef}
          role="dialog"
          aria-modal="true"
          aria-label="Site navigation"
          onMouseMove={handleContainerMouseMove}
          initial={reducedMotion ? { opacity: 0 } : { opacity: 1 }}
          animate={{ opacity: 1 }}
          exit={
            reducedMotion
              ? { opacity: 0, transition: { duration: 0.15 } }
              : { opacity: 1, transition: { delay: 0.78, duration: 0.05 } }
          }
          className="fixed inset-0 z-[100] flex flex-col justify-between overflow-y-auto overflow-x-hidden"
        >
          {/* Single Underlay Blur (avoids 6-column backdrop-blur compositing flicker) */}
          <motion.div
            aria-hidden="true"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1, transition: { duration: 0.25 } }}
            exit={{ opacity: 0, transition: { delay: 0.45, duration: 0.3 } }}
            className="fixed inset-0 bg-black/35 backdrop-blur-md pointer-events-none z-0"
          />

          {/* Staggered Architectural Curtain Shutters (symmetric open & close sweep) */}
          <div aria-hidden="true" className="fixed inset-0 flex pointer-events-none z-0">
            {[...Array(CURTAIN_COLUMNS)].map((_, colIdx) => (
              <motion.div
                key={colIdx}
                initial={reducedMotion ? { opacity: 0 } : { y: "-100%" }}
                animate={
                  reducedMotion
                    ? { opacity: 1 }
                    : {
                        y: "0%",
                        transition: {
                          duration: 0.52,
                          ease: MOTION_EASE.curtain,
                          delay: colIdx * 0.035,
                        },
                      }
                }
                exit={
                  reducedMotion
                    ? { opacity: 0, transition: { duration: 0.15 } }
                    : {
                        y: "-100%",
                        transition: {
                          duration: 0.52,
                          ease: MOTION_EASE.curtain,
                          delay: 0.08 + colIdx * 0.035,
                        },
                      }
                }
                className="flex-1 h-full bg-[#141413]"
              />
            ))}
          </div>

          {/* Synchronized Content Layer */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{
              opacity: 1,
              transition: {
                duration: reducedMotion ? 0.15 : 0.35,
                delay: reducedMotion ? 0 : 0.18,
                ease: MOTION_EASE.luxury,
              },
            }}
            exit={{
              opacity: 0,
              transition: {
                duration: reducedMotion ? 0.12 : 0.18,
                ease: "easeOut",
              },
            }}
            className="relative z-10 flex flex-col justify-between min-h-full"
          >
          {/* Top Bar */}
          <div className="relative z-10 lumora-container px-6 md:px-12 pt-6 pb-4 md:pt-8 md:pb-5">
            <div className="flex justify-between items-center">
              <div className="flex items-center gap-3">
                <span className="font-serif text-2xl tracking-wide text-ivory">
                  Lumora
                </span>
                <span className="hidden sm:inline-block lumora-eyebrow text-ivory/50 border-l border-ivory/15 pl-3">
                  Index — {String(activeShowcaseIndex + 1).padStart(2, "0")} /{" "}
                  {String(PRIMARY_NAV_ITEMS.length).padStart(2, "0")}
                </span>
              </div>

              <motion.button
                ref={closeButtonRef}
                type="button"
                onClick={() => {
                  setHoveredIndex(null);
                  onClose();
                }}
                onMouseMove={closeMagnet.onMouseMove}
                onMouseLeave={closeMagnet.onMouseLeave}
                style={closeMagnet.style}
                aria-label="Close navigation menu"
                className="group relative p-3.5 rounded-full bg-ivory/10 text-ivory hover:bg-ivory hover:text-near-black transition-colors duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ivory"
                whileHover={reducedMotion ? undefined : { rotate: 90 }}
                whileTap={reducedMotion ? undefined : { scale: 0.9 }}
                data-cursor="CLOSE"
              >
                <X size={22} strokeWidth={1.5} />
              </motion.button>
            </div>
            <div className="w-full h-[1px] bg-ivory/12 mt-4 md:mt-5" />
          </div>

          {/* Main 2-Column Editorial Stage */}
          <div className="relative z-10 lumora-container flex-1 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center px-6 md:px-12 py-4">
            {/* Left Column: Primary Navigation */}
            <nav
              aria-label="Primary"
              onMouseLeave={() => setHoveredIndex(null)}
              className="lg:col-span-7 xl:col-span-8"
            >
              <ul className="w-full">
                {PRIMARY_NAV_ITEMS.map((item, i) => {
                  const isCurrentRoute = pathname === item.path;
                  const isActive = hoveredIndex === i || (hoveredIndex === null && isCurrentRoute);
                  const isDimmed = hoveredIndex !== null && hoveredIndex !== i;

                  return (
                    <li key={item.path} className="relative">
                      <Link
                        href={item.path}
                        onClick={handleLinkSelect}
                        onMouseEnter={() => setHoveredIndex(i)}
                        onFocus={() => setHoveredIndex(i)}
                        onBlur={() => setHoveredIndex(null)}
                        aria-current={isCurrentRoute ? "page" : undefined}
                        data-cursor="OPEN"
                        className={`group flex items-center justify-between py-3.5 sm:py-4 md:py-5 transition-all duration-300 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ivory rounded-sm ${
                          isDimmed ? "opacity-60" : "opacity-100"
                        }`}
                      >
                        <div className="overflow-hidden py-1.5 pr-6">
                          <motion.div
                            initial={reducedMotion ? false : { y: "115%", skewY: 3 }}
                            animate={{ y: "0%", skewY: 0 }}
                            exit={reducedMotion ? undefined : { y: "-115%", opacity: 0 }}
                            transition={
                              reducedMotion
                                ? { duration: 0.1 }
                                : {
                                    duration: 0.6,
                                    delay: 0.2 + i * 0.06,
                                    ease: MOTION_EASE.luxury,
                                  }
                            }
                            className="flex items-baseline gap-4 sm:gap-6 md:gap-8 transition-transform duration-300 ease-out group-hover:translate-x-3"
                          >
                            <span className="font-sans text-[10px] tracking-[0.22em] text-ivory/45 group-hover:text-ivory transition-colors">
                              {String(i + 1).padStart(2, "0")}
                            </span>
                            <span
                              className={`lumora-link-underline font-serif text-3xl sm:text-5xl md:text-6xl leading-[1.05] text-ivory transition-all duration-300 ${
                                isCurrentRoute ? "italic" : "group-hover:italic"
                              }`}
                            >
                              {item.name}
                            </span>
                          </motion.div>
                        </div>

                        <div className="flex items-center gap-3 sm:gap-4 flex-shrink-0">
                          <span
                            className={`hidden sm:inline-block font-sans text-[10px] uppercase tracking-[0.2em] transition-colors ${
                              isActive ? "text-ivory" : "text-ivory/50"
                            }`}
                          >
                            {isCurrentRoute ? "Current" : item.subtitle}
                          </span>
                          <ArrowUpRight
                            size={18}
                            className="text-ivory/50 group-hover:text-ivory group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all"
                          />
                        </div>
                      </Link>
                      <div className="w-full h-[1px] bg-ivory/10" />
                    </li>
                  );
                })}
              </ul>
            </nav>

            {/* Right Column: Editorial Showcase Panel */}
            <aside
              aria-hidden="true"
              className="hidden lg:flex lg:col-span-5 xl:col-span-4 flex-col justify-between p-7 rounded-2xl border border-ivory/10 bg-white/[0.04] backdrop-blur-sm"
            >
              <div className="flex items-center justify-between text-[10px] font-sans uppercase tracking-[0.22em] text-ivory/55 mb-5">
                <span className="flex items-center gap-1.5">
                  <Sparkles size={11} />
                  {activeItem.edition}
                </span>
                <span>Lumora Press</span>
              </div>

              <div className="relative h-56 w-full flex items-center justify-center overflow-hidden rounded-xl bg-black/30 border border-ivory/10">
                {previewBook?.coverImage ? (
                  <div className="flex items-center gap-5 px-5 w-full">
                    <div className="w-24 aspect-[2/3] rounded-sm overflow-hidden shadow-md border border-ivory/15 flex-shrink-0">
                      <BookCoverMedia
                        src={previewBook.coverImage}
                        title={previewBook.title}
                        author={previewBook.author}
                        lazy={false}
                      />
                    </div>
                    <div className="min-w-0">
                      <span className="font-sans text-[9px] uppercase tracking-[0.2em] text-ivory/55 block mb-1">
                        {previewBook.genre || "Archive Edition"}
                      </span>
                      <p className="font-serif text-xl leading-snug text-ivory line-clamp-2">
                        {previewBook.title}
                      </p>
                      <p className="font-sans text-[10px] uppercase tracking-[0.16em] text-ivory/60 mt-1.5 truncate">
                        {previewBook.author}
                      </p>
                    </div>
                  </div>
                ) : (
                  <p className="font-serif italic text-xl text-ivory/70 text-center px-6">
                    “Every book holds a world waiting to be turned.”
                  </p>
                )}
              </div>

              <div className="mt-5 pt-4 border-t border-ivory/10 flex items-center justify-between text-[10px] font-sans uppercase tracking-[0.2em] text-ivory/55">
                <span>{activeItem.subtitle}</span>
                <span>→ Select to enter</span>
              </div>
            </aside>
          </div>

          {/* Floating Pointer-Tracked Cover Preview */}
          <AnimatePresence>
            {enablePointerPreview && hoveredIndex !== null && previewBook?.coverImage && (
              <motion.div
                key={`float-${previewBook.id}`}
                aria-hidden="true"
                initial={{ opacity: 0, scale: 0.84 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.88 }}
                transition={{ duration: 0.24, ease: MOTION_EASE.luxury }}
                style={{ x: previewX, y: previewY, rotate: previewRotate }}
                className="fixed top-0 left-0 z-[110] pointer-events-none hidden xl:block w-36 rounded-lg overflow-hidden shadow-xl border border-ivory/15 bg-[#1c1b19]"
              >
                <div className="aspect-[2/3] w-full overflow-hidden">
                  <BookCoverMedia
                    src={previewBook.coverImage}
                    title={previewBook.title}
                    author={previewBook.author}
                    lazy={false}
                  />
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Secondary Navigation Footer */}
          <div className="relative z-10 lumora-container px-6 md:px-12 pb-6 md:pb-8">
            <div className="w-full h-[1px] bg-ivory/12 mb-5" />
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-6 text-[11px] font-sans">
              {SECONDARY_GROUPS.map((group) => (
                <div key={group.heading}>
                  <span className="text-[10px] uppercase tracking-[0.2em] text-ivory/45 block mb-2">
                    {group.heading}
                  </span>
                  <ul className="flex flex-wrap gap-x-4 gap-y-1.5 text-ivory/75">
                    {group.links.map((link) => (
                      <li key={link.href}>
                        <Link
                          href={link.href}
                          onClick={handleLinkSelect}
                          className={`lumora-link-underline hover:text-ivory transition-colors ${
                            pathname === link.href ? "font-semibold text-ivory" : ""
                          }`}
                        >
                          {link.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}

              <div className="col-span-2 sm:col-span-1">
                <span className="text-[10px] uppercase tracking-[0.2em] text-ivory/45 block mb-2">
                  Account
                </span>
                <ul className="flex flex-wrap gap-x-4 gap-y-1.5 text-ivory/75">
                  <li>
                    <Link
                      href="/profile"
                      onClick={handleLinkSelect}
                      className="lumora-link-underline hover:text-ivory transition-colors"
                    >
                      My Profile
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/saved-books"
                      onClick={handleLinkSelect}
                      className="lumora-link-underline hover:text-ivory transition-colors"
                    >
                      Saved Books
                    </Link>
                  </li>
                  <li>
                    {authUser ? (
                      <button
                        type="button"
                        onClick={handleSignOut}
                        className="lumora-link-underline hover:text-ivory transition-colors"
                      >
                        Sign Out
                      </button>
                    ) : (
                      <Link
                        href="/journal"
                        onClick={handleLinkSelect}
                        className="lumora-link-underline hover:text-ivory transition-colors"
                      >
                        Sign In
                      </Link>
                    )}
                  </li>
                </ul>
              </div>
            </div>
          </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
