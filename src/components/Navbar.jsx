"use client";

import { motion, useScroll, useTransform } from "framer-motion";
import { Bookmark, ShoppingBag, User } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { useLumora } from "@/context/LumoraContext";
import { useIsHydrated, useIsTouchDevice, useMagnetic, usePrefersReducedMotion } from "@/lib/animation";
import FullscreenMenu from "./FullscreenMenu";

export default function Navbar() {
  const { scrollY } = useScroll();
  const isMounted = useIsHydrated();
  const isTouch = useIsTouchDevice();
  const reducedMotion = usePrefersReducedMotion();
  const pathname = usePathname();
  const [menuOpenPath, setMenuOpenPath] = useState(null);
  const menuOpen = menuOpenPath === pathname;
  const menuButtonRef = useRef(null);
  const menuMagnet = useMagnetic(!isTouch && !reducedMotion, { maxX: 4, maxY: 3 });
  const { openOverlay, activeOverlay, cartCount, savedCount } = useLumora();

  // Close fullscreen menu on Escape key
  useEffect(() => {
    if (!menuOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        setMenuOpenPath(null);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [menuOpen]);

  // Lock background scroll when fullscreen menu is open
  useEffect(() => {
    if (typeof document === "undefined") return;
    if (menuOpen) {
      document.documentElement.classList.add("lenis-stopped");
      document.body.style.overflow = "hidden";
      window.__lenis?.stop();
    } else if (!activeOverlay) {
      document.documentElement.classList.remove("lenis-stopped");
      document.body.style.overflow = "";
      window.__lenis?.start();
    }

    return () => {
      if (menuOpen && !activeOverlay) {
        document.documentElement.classList.remove("lenis-stopped");
        document.body.style.overflow = "";
        window.__lenis?.start();
      }
    };
  }, [menuOpen, activeOverlay]);
  
  // Advanced scroll animations
  const navY = useTransform(scrollY, [0, 100], [0, 16]);
  const logoOpacity = useTransform(scrollY, [0, 50], [1, 0]);
  const logoPointerEvents = useTransform(scrollY, [0, 50], ["auto", "none"]);
  const blurAmount = useTransform(scrollY, [0, 100], ["blur(0px)", "blur(16px)"]);
  const bgOpacity = useTransform(scrollY, [0, 100], ["rgba(250, 250, 248, 0)", "rgba(250, 250, 248, 0.85)"]);
  const borderColor = useTransform(scrollY, [0, 100], ["rgba(17, 17, 17, 0)", "rgba(17, 17, 17, 0.05)"]);
  const paddingY = useTransform(scrollY, [0, 100], ["2rem", "0.75rem"]);
  
  if (!isMounted) return null;

  return (
    <>
      <motion.header
        className="hidden md:flex fixed top-0 left-0 w-full z-50 justify-center px-4"
        initial={{ y: -100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 1, delay: 0.5, ease: [0.16, 1, 0.3, 1] }}
      >
        <motion.nav 
          style={{ 
            width: "100%", 
            y: navY,
            paddingTop: paddingY, 
            paddingBottom: paddingY,
          }}
          className="flex items-center justify-between px-6 transition-colors duration-300"
        >
          <div className="flex items-center w-1/3">
            <motion.button 
              ref={menuButtonRef}
              onClick={() => setMenuOpenPath(pathname)}
              onMouseMove={menuMagnet.onMouseMove}
              onMouseLeave={menuMagnet.onMouseLeave}
              style={menuMagnet.style}
              aria-expanded={menuOpen}
              aria-label="Open navigation menu"
              data-cursor="OPEN"
              className="bg-white/90 backdrop-blur-md px-4 py-2 text-[10px] sm:text-xs font-sans tracking-[0.2em] uppercase border border-near-black/15 rounded-full hover:bg-near-black hover:text-white transition-all duration-300 shadow-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-near-black"
              whileHover={reducedMotion ? undefined : { scale: 1.04 }}
              whileTap={reducedMotion ? undefined : { scale: 0.96 }}
            >
              Menu
            </motion.button>
          </div>

          <motion.div className="flex w-1/3 justify-center" style={{ opacity: logoOpacity, pointerEvents: logoPointerEvents }}>
            <Link href="/" aria-label="Lumora Home" className="font-serif text-2xl font-medium tracking-wide flex items-center gap-2 transition-transform duration-300 hover:scale-110 origin-center focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-near-black rounded-sm">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 100 100"
                className="w-8 h-8 lg:hidden"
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
              <span className="relative hidden lg:inline">
                Lumora
              </span>
            </Link>
          </motion.div>

          <div className="flex items-center justify-end w-1/3">
            <motion.div 
              className="flex items-center gap-1 md:gap-2 px-2 py-1 rounded-full transition-shadow duration-300"
              style={{
                backgroundColor: bgOpacity,
                backdropFilter: blurAmount,
                WebkitBackdropFilter: blurAmount,
                borderColor: borderColor,
                borderWidth: "1px",
                borderStyle: "solid"
              }}
            >
              {/* Bookmark / Saved Drawer Button */}
              <motion.button 
                onClick={() => openOverlay("saved")}
                aria-label="Open saved books"
                className="relative p-2 rounded-full text-near-black hover:bg-near-black/5 transition-colors hidden sm:flex items-center justify-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-near-black"
                whileHover={{ scale: 1.1, y: -2 }}
                whileTap={{ scale: 0.9 }}
                title="Saved Masterpieces"
                data-cursor="SAVED"
              >
                <Bookmark size={18} strokeWidth={1.5} className={savedCount > 0 ? "fill-near-black" : ""} />
                {savedCount > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-[17px] h-[17px] bg-near-black text-ivory text-[9px] font-sans font-semibold rounded-full flex items-center justify-center px-1 shadow-sm">
                    {savedCount}
                  </span>
                )}
              </motion.button>

              {/* Shopping Bag / Cart Drawer Button */}
              <motion.button 
                onClick={() => openOverlay("cart")}
                aria-label={`Open shopping cart (${cartCount} items)`}
                className="relative p-2 rounded-full text-near-black hover:bg-near-black/5 transition-colors flex items-center justify-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-near-black"
                whileHover={{ scale: 1.1, y: -2 }}
                whileTap={{ scale: 0.9 }}
                title="Curated Bag"
                data-cursor="CART"
              >
                <ShoppingBag size={18} strokeWidth={1.5} />
                {cartCount > 0 && (
                  <motion.span 
                    key={cartCount}
                    initial={{ scale: 0.5 }}
                    animate={{ scale: 1 }}
                    className="absolute -top-1 -right-1 min-w-[17px] h-[17px] bg-near-black text-ivory text-[9px] font-sans font-semibold rounded-full flex items-center justify-center px-1 shadow-sm"
                  >
                    {cartCount}
                  </motion.span>
                )}
              </motion.button>

              {/* User Profile Dossier Button */}
              <motion.button 
                onClick={() => openOverlay("profile")}
                aria-label="Open curator profile"
                className="relative p-2 rounded-full text-near-black hover:bg-near-black/5 transition-colors hidden sm:flex items-center justify-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-near-black"
                whileHover={{ scale: 1.1, y: -2 }}
                whileTap={{ scale: 0.9 }}
                title="Curator Dossier"
                data-cursor="PROFILE"
              >
                <User size={18} strokeWidth={1.5} />
              </motion.button>
            </motion.div>
          </div>
        </motion.nav>
      </motion.header>

      {/* Full Screen Editorial Menu */}
      <FullscreenMenu
        isOpen={menuOpen}
        onClose={() => setMenuOpenPath(null)}
        triggerRef={menuButtonRef}
      />
    </>
  );
}
