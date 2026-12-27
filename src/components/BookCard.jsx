"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import {
  useCoverTilt,
  useIsTouchDevice,
  usePrefersReducedMotion,
} from "@/lib/animation";
import BookCoverMedia from "@/components/shared/BookCoverMedia";

export default function BookCard({ book, isActive, onSelectSlide }) {
  const isTouch = useIsTouchDevice();
  const reducedMotion = usePrefersReducedMotion();
  const enablePointerMotion = isActive && !isTouch && !reducedMotion;

  const tilt = useCoverTilt(enablePointerMotion, {
    maxTilt: 4,
    maxParallax: 3.5,
  });

  const coverContent = (
    <BookCoverMedia
      src={book.coverImage}
      title={book.title}
      author={book.author}
      lazy={!isActive}
      imgStyle={tilt.imgStyle}
      imgClassName={`transition-transform duration-700 ease-out ${
        isActive ? "scale-[1.01] group-hover/book:scale-[1.04]" : "scale-100"
      }`}
    />
  );

  return (
    <div
      className="relative w-full aspect-[2/3] group/book select-none"
      style={{ perspective: 1000 }}
    >
      <motion.div
        onMouseMove={tilt.onPointerMove}
        onMouseLeave={tilt.onPointerLeave}
        whileHover={enablePointerMotion ? { y: -6 } : undefined}
        transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
        style={tilt.cardStyle}
        className={`relative w-full h-full rounded-[4px] overflow-hidden bg-[#ece8df] border border-near-black/10 transition-[box-shadow,filter] duration-500 ease-out ${
          isActive
            ? "shadow-[0_28px_56px_rgba(17,17,17,0.2)] brightness-100"
            : "shadow-[0_14px_30px_rgba(17,17,17,0.12)] brightness-[0.93] hover:brightness-100"
        }`}
      >
        {isActive ? (
          <Link
            href={`/books/${book.id}`}
            data-cursor="VIEW"
            aria-label={`View ${book.title} by ${book.author}`}
            className="block w-full h-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-near-black"
          >
            {coverContent}
          </Link>
        ) : (
          <button
            type="button"
            onClick={onSelectSlide}
            data-cursor="VIEW"
            aria-label={`Focus ${book.title} by ${book.author}`}
            className="block w-full h-full text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-near-black"
          >
            {coverContent}
          </button>
        )}
      </motion.div>

      {/* Subtle Soft Contact Shadow Beneath Active Book */}
      <div
        aria-hidden="true"
        className={`mx-auto mt-3 h-3 w-[78%] rounded-full bg-near-black/15 blur-md transition-opacity duration-500 pointer-events-none ${
          isActive ? "opacity-100" : "opacity-35"
        }`}
      />
    </div>
  );
}
