"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

export default function LoadingScreen({ onComplete }) {
  const [progress, setProgress] = useState(0);
  const [isComplete, setIsComplete] = useState(false);
  const [mounted, setMounted] = useState(false);
  const columns = 10;

  useEffect(() => {
    setMounted(true);
    const duration = 2500; // 2.5s loading time
    const interval = 25; // Update every 25ms
    const steps = duration / interval;
    let currentStep = 0;

    // Use a custom easing function for the progress for a more organic feel
    const easeOutQuart = (x) => 1 - Math.pow(1 - x, 4);

    const timer = setInterval(() => {
      currentStep++;
      const rawProgress = currentStep / steps;
      const easedProgress = easeOutQuart(rawProgress);
      const newProgress = Math.min(Math.floor(easedProgress * 100), 100);
      
      setProgress(newProgress);

      if (currentStep >= steps) {
        clearInterval(timer);
        setTimeout(() => {
          setIsComplete(true);
          // Wait for exit animation of the staircases
          setTimeout(() => {
             if (onComplete) onComplete();
          }, 1500); 
        }, 400);
      }
    }, interval);

    return () => clearInterval(timer);
  }, [onComplete]);

  const staircaseVariants = {
    initial: { top: 0 },
    exit: (i) => ({
      top: "-100dvh",
      transition: {
        duration: 0.8,
        ease: [0.76, 0, 0.24, 1], // Custom ease for a premium feel
        delay: 0.05 * i, // Faster stagger with more columns
      },
    }),
  };

  if (!mounted) return null;

  return (
    <AnimatePresence>
      {!isComplete && (
        <div className="fixed inset-0 z-[10000] pointer-events-none flex w-full h-[100dvh]">
          {/* Staircase Backgrounds */}
          {[...Array(columns)].map((_, i) => (
            <motion.div
              key={i}
              custom={columns - i - 1} // Stagger from right to left
              variants={staircaseVariants}
              initial="initial"
              exit="exit"
              className="relative h-full bg-[#0a0a0a] flex-1 w-full border-r border-[#1a1a1a]/30 last:border-r-0"
            />
          ))}

          {/* Subtle Grain Overlay for premium texture */}
          <div 
            className="absolute inset-0 opacity-[0.03] mix-blend-overlay pointer-events-none" 
            style={{ backgroundImage: 'url("https://upload.wikimedia.org/wikipedia/commons/7/76/1k_Dissolve_Noise_Texture.png")' }}
          />

          {/* Loader Content */}
          <motion.div
            className="absolute inset-0 flex flex-col justify-between text-[#e6e4d5] z-10 p-8 md:p-12 overflow-hidden"
            exit={{ opacity: 0, transition: { duration: 0.5, ease: "easeInOut" } }}
          >
            {/* Top Bar */}
            <div className="w-full flex justify-between items-start font-mono text-[10px] md:text-xs tracking-[0.3em] uppercase">
              <motion.span initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, delay: 0.2, ease: [0.76, 0, 0.24, 1] }}>
                Lumora
              </motion.span>
              <motion.span initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, delay: 0.3, ease: [0.76, 0, 0.24, 1] }}>
                Experience
              </motion.span>
            </div>

            {/* Center Giant Typography */}
            <div className="flex flex-col items-center justify-center w-full flex-1">
              <div className="overflow-hidden py-4">
                <motion.h1 
                  className="font-serif text-[12vw] md:text-[10vw] leading-none tracking-tight uppercase flex text-center"
                  variants={{
                    exit: { y: "-40%", opacity: 0, transition: { duration: 0.8, ease: [0.76, 0, 0.24, 1] } }
                  }}
                  exit="exit"
                >
                  {Array.from("Lumora").map((char, index) => (
                    <motion.span 
                      key={index}
                      initial={{ y: "110%", rotateZ: 5 }}
                      animate={{ y: 0, rotateZ: 0 }}
                      transition={{ 
                        duration: 1.2, 
                        ease: [0.76, 0, 0.24, 1], 
                        delay: index * 0.08 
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
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 0.6, x: 0 }}
                transition={{ duration: 1, delay: 0.8, ease: [0.76, 0, 0.24, 1] }}
              >
                Immersive literary journeys
              </motion.div>
              
              <div className="text-[12vw] md:text-[8vw] font-light leading-none tracking-tighter tabular-nums flex items-baseline h-auto overflow-hidden">
                <motion.div
                  initial={{ y: "100%" }}
                  animate={{ y: 0 }}
                  transition={{ duration: 1, ease: [0.76, 0, 0.24, 1], delay: 0.5 }}
                  className="flex items-baseline"
                >
                  {progress}
                  <span className="text-xl md:text-3xl ml-1 md:ml-2 opacity-50 font-sans tracking-normal">%</span>
                </motion.div>
              </div>
            </div>
            
            {/* Absolute Bottom Progress Line */}
            <div className="absolute bottom-0 left-0 w-full h-[3px] bg-[#e6e4d5]/10">
              <motion.div 
                className="h-full bg-[#e6e4d5]"
                initial={{ width: "0%" }}
                animate={{ width: `${progress}%` }}
                transition={{ duration: 0.1, ease: "linear" }}
              />
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
