"use client";

import { useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import {
  MOTION_EASE,
  setupSectionHeadingReveal,
  useIsTouchDevice,
  useMagnetic,
  usePrefersReducedMotion,
} from "@/lib/animation";
import { MOOD_CATEGORIES } from "@/lib/moods";

export default function GenreSection({
  selectedMood = null,
  onSelectMood,
  onExploreLibrary,
}) {
  const sectionRef = useRef(null);
  const ctaRef = useRef(null);
  const isTouch = useIsTouchDevice();
  const reducedMotion = usePrefersReducedMotion();
  const enableMagnetic = !isTouch && !reducedMotion;
  const ctaMagnet = useMagnetic(enableMagnetic, { maxX: 14, maxY: 10 });
  const innerMagnet = useMagnetic(enableMagnetic, { maxX: 6, maxY: 4 });

  useEffect(() => {
    const cleanupHeader = setupSectionHeadingReveal(sectionRef.current, {
      eyebrowSelector: ".genre-eyebrow",
      start: "top 80%",
    });
    const cleanupCta = setupSectionHeadingReveal(ctaRef.current, {
      headingSelector: ".genre-cta-heading",
      start: "top 85%",
    });
    return () => {
      cleanupHeader();
      cleanupCta();
    };
  }, []);

  return (
    <section id="explore-genres" ref={sectionRef} className="w-full min-h-screen bg-near-black text-ivory py-24 md:py-32 px-6 md:px-12 flex flex-col items-center justify-center relative overflow-hidden">
      <div className="lumora-container">
        <h2 className="genre-eyebrow lumora-eyebrow text-ivory/60 mb-14 md:mb-16 text-center">Explore by Mood</h2>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-10 md:gap-y-12 w-full">
          {[{ slug: null, label: "All" }, ...MOOD_CATEGORIES].map((mood, i) => {
            const isSelected = selectedMood === mood.slug;
            return (
              <motion.button
                key={mood.slug ?? "all"}
                type="button"
                onClick={() => onSelectMood?.(mood.slug)}
                aria-pressed={isSelected}
                className={`group relative text-left cursor-pointer border-b pb-6 focus-visible:outline-none focus-visible:border-ivory transition-colors duration-300 ${
                  isSelected
                    ? "border-ivory text-ivory"
                    : "border-ivory/15 hover:border-ivory/40"
                }`}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.06, duration: 0.6 }}
                data-cursor="EXPLORE"
              >
                <span className="font-sans text-[10px] tracking-[0.22em] text-ivory/35 block mb-2">
                  {String(i + 1).padStart(2, "0")}
                  {isSelected ? " · ACTIVE" : ""}
                </span>
                <h3
                  className={`font-serif text-[clamp(2rem,3vw,3rem)] leading-[1.1] tracking-[-0.01em] transition-transform duration-500 ease-out group-hover:translate-x-3 group-focus-visible:translate-x-3 ${
                    isSelected ? "translate-x-2" : ""
                  }`}
                >
                  {mood.label}
                </h3>

                {/* Decorative minimal element */}
                <div
                  className={`absolute right-0 bottom-6 transition-all duration-500 text-ivory/60 ${
                    isSelected
                      ? "opacity-100 translate-x-0 text-ivory"
                      : "opacity-0 translate-x-[-10px] group-hover:opacity-100 group-hover:translate-x-0 group-focus-visible:opacity-100 group-focus-visible:translate-x-0"
                  }`}
                >
                  ↗
                </div>
              </motion.button>
            );
          })}
        </div>
      </div>
      
      {/* Awwwards Editorial Finale & Magnetic CTA */}
      <div
        ref={ctaRef}
        className="relative w-full lumora-container mt-28 md:mt-36 pt-20 md:pt-24 pb-12 md:pb-16 text-center flex flex-col items-center justify-center"
      >
        <h2 className="genre-cta-heading lumora-display-cta mb-12 md:mb-14">
          Your next story
          <br />
          <span className="italic font-light text-ivory/85">is waiting.</span>
        </h2>

        {/* Magnetic Kinetic Pill Button */}
        <div className="relative inline-flex items-center justify-center">
          <motion.button
            type="button"
            onClick={() => onExploreLibrary?.()}
            onMouseMove={(e) => {
              ctaMagnet.onMouseMove(e);
              innerMagnet.onMouseMove(e);
            }}
            onMouseLeave={() => {
              ctaMagnet.onMouseLeave();
              innerMagnet.onMouseLeave();
            }}
            style={ctaMagnet.style}
            whileTap={reducedMotion ? undefined : { scale: 0.95 }}
            data-cursor="EXPLORE"
            className="group/cta relative inline-flex items-center justify-center px-9 py-4.5 md:px-11 md:py-5 rounded-full bg-ivory text-near-black overflow-hidden shadow-[0_20px_50px_rgba(0,0,0,0.45)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ivory"
          >
            {/* Expanding Liquid Curtain Fill */}
            <span
              aria-hidden="true"
              className="absolute inset-0 bg-near-black translate-y-[102%] group-hover/cta:translate-y-0 transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] rounded-full"
            />

            {/* Inner Magnetic Label + Kinetic Swap */}
            <motion.span
              style={innerMagnet.style}
              className="relative z-10 flex items-center gap-3 font-sans uppercase text-xs md:text-sm tracking-[0.22em] font-medium text-near-black group-hover/cta:text-ivory transition-colors duration-500"
            >
              <span className="relative overflow-hidden h-[1.3em] flex flex-col justify-start">
                <span className="block transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover/cta:-translate-y-full">
                  Explore the Library
                </span>
                <span
                  aria-hidden="true"
                  className="block transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover/cta:-translate-y-full"
                >
                  Explore the Library
                </span>
              </span>

              <span className="relative w-4 h-4 overflow-hidden flex items-center justify-center">
                <ArrowUpRight
                  size={15}
                  className="transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover/cta:translate-x-4 group-hover/cta:-translate-y-4"
                />
                <ArrowUpRight
                  size={15}
                  aria-hidden="true"
                  className="absolute -translate-x-4 translate-y-4 transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover/cta:translate-x-0 group-hover/cta:translate-y-0"
                />
              </span>
            </motion.span>
          </motion.button>
        </div>
      </div>
    </section>
  );
}
