"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";

export default function Cursor() {
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [isPointer, setIsPointer] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [customText, setCustomText] = useState("");

  useEffect(() => {
    // Disable on mobile
    if (typeof window !== 'undefined') {
      const checkMobile = () => window.matchMedia("(pointer: coarse)").matches;
      setIsMobile(checkMobile());
      if (checkMobile()) return;
    }

    const moveCursor = (e) => {
      setPosition({ x: e.clientX, y: e.clientY });
      if (!isVisible) setIsVisible(true);
    };

    const handleMouseLeave = () => setIsVisible(false);
    const handleMouseEnter = () => setIsVisible(true);

    const handleElementHover = (e) => {
      const target = e.target;
      
      const isClickable = 
        target.tagName.toLowerCase() === 'a' ||
        target.tagName.toLowerCase() === 'button' ||
        target.closest('a') ||
        target.closest('button') ||
        window.getComputedStyle(target).cursor === 'pointer';
        
      setIsPointer(isClickable);

      // Check for data-cursor attributes
      const customCursorElement = target.closest('[data-cursor]');
      if (customCursorElement) {
        setCustomText(customCursorElement.getAttribute('data-cursor') || "");
      } else {
        setCustomText("");
      }
    };

    window.addEventListener("mousemove", moveCursor);
    document.body.addEventListener("mouseleave", handleMouseLeave);
    document.body.addEventListener("mouseenter", handleMouseEnter);
    window.addEventListener("mouseover", handleElementHover);

    return () => {
      window.removeEventListener("mousemove", moveCursor);
      document.body.removeEventListener("mouseleave", handleMouseLeave);
      document.body.removeEventListener("mouseenter", handleMouseEnter);
      window.removeEventListener("mouseover", handleElementHover);
    };
  }, [isVisible]);

  if (isMobile) return null;

  return (
    <motion.div
      className="fixed top-0 left-0 pointer-events-none z-[9999] flex items-center justify-center mix-blend-difference"
      animate={{
        x: position.x,
        y: position.y,
        opacity: isVisible ? 1 : 0,
      }}
      transition={{
        type: "tween",
        ease: "backOut",
        duration: 0.15,
      }}
      style={{
        translateX: "-50%",
        translateY: "-50%",
      }}
    >
      <motion.div
        className="bg-ivory rounded-full flex items-center justify-center overflow-hidden"
        animate={{
          width: customText ? 80 : (isPointer ? 48 : 16),
          height: customText ? 80 : (isPointer ? 48 : 16),
        }}
        transition={{ duration: 0.3, ease: "easeOut" }}
      >
        {customText && (
          <motion.span 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-[10px] font-sans font-medium text-near-black uppercase tracking-wider"
          >
            {customText}
          </motion.span>
        )}
      </motion.div>
    </motion.div>
  );
}
