"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import SplitType from "split-type";
import HeroBook from "./HeroBook";
import LoadingScreen from "./LoadingScreen";

gsap.registerPlugin(ScrollTrigger);

export default function Hero() {
  const headlineRef = useRef(null);
  const containerRef = useRef(null);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    if (!isLoaded) return;

    // Use a small timeout to let the DOM settle before splitting
    const timer = setTimeout(() => {
      let ctx = gsap.context(() => {
        // Split the text for sequential animation
        const splitText1 = new SplitType(".story-text-1", { types: "words" });
        const splitText2 = new SplitType(".story-text-2", { types: "words" });
        const splitText3 = new SplitType(".story-text-3", { types: "chars" });

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: containerRef.current,
            start: "top top",
            end: "+=3500", // extended scroll length for cinematic feel
            scrub: 1,
            pin: true,
          }
        });

        // Initially set up elements
        gsap.set([".story-text-1", ".story-text-2", ".story-text-3"], { opacity: 0 });
        gsap.set(splitText1.words, { opacity: 0, y: 150, filter: "blur(10px)" });
        gsap.set(splitText2.words, { opacity: 0, y: 150, filter: "blur(10px)" });
        gsap.set(splitText3.chars, { opacity: 0, y: 150, scale: 0.8, filter: "blur(10px)" });
        
        // Phase 1: Intro out
        tl.to(".intro-text", { y: -50, opacity: 0, duration: 1 });

        // Phase 2: Wait for book to open, then slowly fade it out at the very end
        tl.to(".hero-book-wrapper", {
          opacity: 0,
          duration: 1,
          ease: "power2.inOut"
        }, "+=2"); // Starts fading near the end of the scroll

        // Phase 3: Reveal "EVERY BOOK HOLDS A WORLD"
        // Text starts lower and rises up
        tl.set(".story-text-1", { opacity: 1 }, "<0.5");
        tl.to(splitText1.words, {
          opacity: 1,
          y: -100, // Rises upward
          filter: "blur(0px)",
          stagger: 0.15,
          duration: 1.5,
          ease: "power2.out"
        }, "<");

        // Fade out Text 1
        tl.to(".story-text-1", {
          opacity: 0,
          filter: "blur(10px)",
          y: -150, // Continues rising as it fades
          duration: 1.5,
          ease: "power2.inOut"
        }, "+=0.5");

        // Phase 4: Reveal "EVERY PAGE HAS A STORY"
        tl.set(".story-text-2", { opacity: 1 }, "<0.5");
        tl.to(splitText2.words, {
          opacity: 1,
          y: -100, // Rises upward
          filter: "blur(0px)",
          stagger: 0.15,
          duration: 1.5,
          ease: "power2.out"
        }, "<");

        // Fade out Text 2
        tl.to(".story-text-2", {
          opacity: 0,
          filter: "blur(10px)",
          y: -150, // Continues rising as it fades
          duration: 1.5,
          ease: "power2.inOut"
        }, "+=0.5");

        // Phase 5: Reveal "TURN THE PAGE." (dramatic character spread)
        tl.set(".story-text-3", { opacity: 1 }, "<0.5");
        tl.to(splitText3.chars, {
          opacity: 1,
          y: -100, // Rises upward
          scale: 1,
          filter: "blur(0px)",
          stagger: 0.05,
          duration: 2,
          ease: "power3.out"
        }, "<");
        
        // Slight scale-up hold for dramatic effect
        tl.to(".story-text-3", {
          scale: 1.05,
          y: -120, // Keep rising slowly
          duration: 2.5,
          ease: "none"
        }, "<");
      }, containerRef);

      return () => {
        ctx.revert();
      };
    }, 100);

    return () => clearTimeout(timer);
  }, [isLoaded]);

  return (
    <>
      <LoadingScreen onComplete={() => setIsLoaded(true)} />
      
      {/* Wrapper to prevent React DOM mismatch when GSAP injects pin-spacer */}
      <div className="w-full">
        <section 
          ref={containerRef}
          className="relative w-full h-[100svh] min-h-[800px] flex items-center justify-center overflow-hidden bg-[#f8f8f6]"
        >
        {/* Subtle Fading Grid Background */}
        <div 
          className="absolute inset-0 z-0 opacity-[0.04] pointer-events-none"
          style={{
            backgroundImage: `linear-gradient(to right, #000 1px, transparent 1px), linear-gradient(to bottom, #000 1px, transparent 1px)`,
            backgroundSize: `4rem 4rem`,
            maskImage: `radial-gradient(ellipse at center, black 20%, transparent 80%)`,
            WebkitMaskImage: `radial-gradient(ellipse at center, black 20%, transparent 80%)`
          }}
        />

        {/* INTRO TEXT */}
        <div 
          className="intro-text absolute inset-0 z-40 flex items-center justify-center pointer-events-none"
        >
          <div className="font-serif text-3xl md:text-5xl lg:text-6xl leading-tight tracking-wide text-near-black text-center px-6 max-w-4xl mx-auto select-none">
            <p className="italic font-light">Every page</p>
            <p className="uppercase font-bold tracking-[0.25em] mt-3">A new adventure</p>
          </div>
        </div>

        {/* Story Text 1 (Behind book) */}
        <div className="absolute inset-0 z-10 flex items-center justify-center pointer-events-none px-6 mt-16">
          <div className="story-text-1 font-serif text-[6vw] md:text-[5vw] lg:text-[4vw] leading-[1.1] tracking-tight uppercase text-near-black text-center max-w-4xl mx-auto flex flex-col items-center justify-center gap-2">
            <span className="block">EVERY BOOK</span>
            <span className="block italic font-light opacity-80">HOLDS A WORLD.</span>
          </div>
        </div>

        {/* Story Text 2 (Behind book) */}
        <div className="absolute inset-0 z-10 flex items-center justify-center pointer-events-none px-6 mt-16">
          <div className="story-text-2 font-serif text-[6vw] md:text-[5vw] lg:text-[4vw] leading-[1.1] tracking-tight uppercase text-near-black text-center max-w-4xl mx-auto flex flex-col items-center justify-center gap-2">
            <span className="block">EVERY PAGE</span>
            <span className="block italic font-light opacity-80">HAS A STORY.</span>
          </div>
        </div>

        {/* Story Text 3 (Behind book) */}
        <div className="absolute inset-0 z-10 flex items-center justify-center pointer-events-none px-6 mt-16">
          <div className="story-text-3 font-serif text-[7vw] md:text-[6vw] lg:text-[5vw] leading-[1] tracking-[0.1em] uppercase text-near-black text-center max-w-4xl mx-auto">
            <span className="block font-bold">TURN THE PAGE.</span>
          </div>
        </div>

        {/* 3D Object - Top Layer (Visually dominant) */}
        <div className="hero-book-wrapper absolute inset-0 z-20 pointer-events-none flex items-center justify-center">
          <HeroBook />
        </div>

        {/* Foreground Interactive Content */}
        <motion.div 
          className="absolute inset-0 z-30 w-full max-w-7xl mx-auto px-6 md:px-12 flex flex-col justify-between py-12 pb-16 pointer-events-none"
          initial={{ opacity: 1 }}
        >
          {/* Top spacer */}
          <div className="flex-1"></div>

          <div className="flex flex-col items-center justify-end w-full pb-8">
            {/* Center Scroll Indicator */}
            <motion.div 
              className="hidden md:flex flex-col items-center gap-4 mb-8"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.8, delay: 0.6 }}
            >
              <div className="w-[1px] h-16 bg-near-black/10 overflow-hidden relative">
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
