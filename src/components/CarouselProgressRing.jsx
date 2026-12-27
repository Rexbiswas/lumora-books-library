"use client";

import { Play } from "lucide-react";

const RING_RADIUS = 19;
export const CAROUSEL_RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

export default function CarouselProgressRing({
  circleRef,
  isPlaying,
  reducedMotion,
  onToggle,
}) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={isPlaying ? "Pause autoplay" : "Start autoplay"}
      aria-pressed={isPlaying}
      className="relative w-11 h-11 rounded-full flex items-center justify-center text-near-black hover:scale-105 active:scale-95 transition-transform duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-near-black"
    >
      {/* Background track + SVG progress ring */}
      <svg
        className="absolute inset-0 w-full h-full -rotate-90 pointer-events-none"
        viewBox="0 0 44 44"
        aria-hidden="true"
      >
        <circle
          cx="22"
          cy="22"
          r={RING_RADIUS}
          fill="rgba(255, 255, 255, 0.55)"
          stroke="rgba(17, 17, 17, 0.14)"
          strokeWidth="1.5"
        />
        {!reducedMotion && (
          <circle
            ref={circleRef}
            cx="22"
            cy="22"
            r={RING_RADIUS}
            fill="none"
            stroke="rgba(17, 17, 17, 0.85)"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeDasharray={CAROUSEL_RING_CIRCUMFERENCE}
            strokeDashoffset={isPlaying ? CAROUSEL_RING_CIRCUMFERENCE : CAROUSEL_RING_CIRCUMFERENCE}
            style={{
              opacity: isPlaying ? 1 : 0.25,
              transition: "opacity 250ms ease",
            }}
          />
        )}
      </svg>

      {/* Play / Pause Icon */}
      <span className="relative z-10 flex items-center justify-center">
        {isPlaying ? (
          <span className="flex items-center gap-[3px]" aria-hidden="true">
            <span className="w-[2.5px] h-2.5 bg-near-black rounded-full" />
            <span className="w-[2.5px] h-2.5 bg-near-black rounded-full" />
          </span>
        ) : (
          <Play size={13} className="ml-0.5 fill-current text-near-black" />
        )}
      </span>
    </button>
  );
}
