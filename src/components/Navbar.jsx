"use client";

import { motion, useScroll, useTransform, AnimatePresence } from "framer-motion";
import { Menu, X, Bookmark, ShoppingBag, User } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { useLumora } from "@/context/LumoraContext";

export default function Navbar() {
  const { scrollY } = useScroll();
  const [isMounted, setIsMounted] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const pathname = usePathname();
  const { openOverlay, cartCount, savedCount } = useLumora();
  
  useEffect(() => {
    setIsMounted(true);
  }, []);

  // Close menu on route change
  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);
  
  // Advanced scroll animations
  const navY = useTransform(scrollY, [0, 100], [0, 16]);
  const logoOpacity = useTransform(scrollY, [0, 50], [1, 0]);
  const logoPointerEvents = useTransform(scrollY, [0, 50], ["auto", "none"]);
  const navRadius = useTransform(scrollY, [0, 100], ["0px", "40px"]);
  const blurAmount = useTransform(scrollY, [0, 100], ["blur(0px)", "blur(16px)"]);
  const bgOpacity = useTransform(scrollY, [0, 100], ["rgba(250, 250, 248, 0)", "rgba(250, 250, 248, 0.85)"]);
  const borderColor = useTransform(scrollY, [0, 100], ["rgba(17, 17, 17, 0)", "rgba(17, 17, 17, 0.05)"]);
  const paddingY = useTransform(scrollY, [0, 100], ["2rem", "0.75rem"]);
  
  if (!isMounted) return null;

  const menuVariants = {
    closed: { opacity: 0, clipPath: "circle(0% at 10% 10%)" },
    open: { opacity: 1, clipPath: "circle(150% at 10% 10%)", transition: { duration: 0.8, ease: [0.76, 0, 0.24, 1] } }
  };

  return (
    <>
      <motion.header
        className="fixed top-0 left-0 w-full z-50 flex justify-center px-4"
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
              onClick={() => setMenuOpen(true)}
              className="bg-white/90 backdrop-blur-md px-4 py-2 text-[10px] sm:text-xs font-sans tracking-[0.2em] uppercase border border-near-black/20 rounded-full hover:bg-near-black hover:text-white transition-all duration-300 shadow-sm"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              Menu
            </motion.button>
          </div>

          <motion.div className="flex w-1/3 justify-center" style={{ opacity: logoOpacity, pointerEvents: logoPointerEvents }}>
            <Link href="/" className="font-serif text-2xl font-medium tracking-wide flex items-center gap-2 transition-transform duration-300 hover:scale-110 origin-center">
              <span className="relative">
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
                className="relative p-2 rounded-full text-near-black hover:bg-near-black/5 transition-colors hidden sm:flex items-center justify-center"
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
                className="relative p-2 rounded-full text-near-black hover:bg-near-black/5 transition-colors flex items-center justify-center"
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
                className="relative p-2 rounded-full text-near-black hover:bg-near-black/5 transition-colors hidden sm:flex items-center justify-center"
                whileHover={{ scale: 1.1, y: -2 }}
                whileTap={{ scale: 0.9 }}
                title="Curator Dossier"
                data-cursor="PROFILE"
              >
                <User size={18} strokeWidth={1.5} />
                <span className="absolute bottom-1 right-1 w-2 h-2 rounded-full bg-emerald-500 ring-2 ring-white" />
              </motion.button>
            </motion.div>
          </div>
        </motion.nav>
      </motion.header>

      {/* Full Screen Menu */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div 
            className="fixed inset-0 z-[100] bg-ivory flex flex-col"
            variants={menuVariants}
            initial="closed"
            animate="open"
            exit="closed"
          >
            <div className="flex justify-between items-center p-8 md:p-12">
              <span className="font-serif text-2xl">Lumora</span>
              <motion.button 
                onClick={() => setMenuOpen(false)}
                className="p-4 rounded-full bg-near-black/5 text-near-black hover:bg-near-black hover:text-ivory transition-colors"
                whileHover={{ rotate: 90 }}
                whileTap={{ scale: 0.9 }}
                data-cursor="CLOSE"
              >
                <X size={24} strokeWidth={1.5} />
              </motion.button>
            </div>

            <div className="flex-1 flex flex-col items-center justify-center gap-8 md:gap-12">
              {[
                { name: "Home", path: "/" },
                { name: "Discover", path: "/" },
                { name: "Bestsellers", path: "/" },
                { name: "Authors", path: "/" },
                { name: "About", path: "/" },
              ].map((link, i) => (
                <motion.div
                  key={link.name}
                  initial={{ opacity: 0, y: 50 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 + (i * 0.1), duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                >
                  <Link 
                    href={link.path}
                    className="font-serif text-3xl md:text-4xl lg:text-5xl text-near-black hover:italic transition-all duration-300 relative group"
                    onClick={() => setMenuOpen(false)}
                  >
                    {link.name}
                    <span className="absolute -bottom-2 left-0 w-0 h-[1px] bg-near-black transition-all duration-500 ease-out group-hover:w-full"></span>
                  </Link>
                </motion.div>
              ))}
            </div>
            
            <motion.div 
              className="p-8 md:p-12 flex justify-between items-end text-xs uppercase tracking-widest font-sans text-secondary-text"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1, duration: 1 }}
            >
              <div>
                <span>Socials</span>
                <div className="flex gap-4 mt-2">
                  <a href="#" className="hover:text-near-black transition-colors">Instagram</a>
                  <a href="#" className="hover:text-near-black transition-colors">Twitter</a>
                </div>
              </div>
              <div className="text-right">
                <span>Contact</span>
                <div className="mt-2 text-near-black">hello@lumora.com</div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
