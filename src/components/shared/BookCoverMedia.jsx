"use client";

import { useState } from "react";
import { motion } from "framer-motion";

export default function BookCoverMedia({
  src,
  title,
  author,
  imgStyle,
  imgClassName = "",
  lazy = true,
  crossOrigin = "anonymous",
}) {
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(!src);

  return (
    <div className="relative w-full h-full bg-[#ece8df] overflow-hidden">
      {/* Hardcover Spine Crease & Highlight */}
      <div
        aria-hidden="true"
        className="absolute inset-y-0 left-0 w-3.5 bg-gradient-to-r from-black/30 via-white/15 to-transparent z-20 pointer-events-none"
      />
      <div
        aria-hidden="true"
        className="absolute inset-y-0 left-[11px] w-[1px] bg-black/15 z-20 pointer-events-none"
      />
      {/* Subtle Fore-Edge Paper Detail */}
      <div
        aria-hidden="true"
        className="absolute inset-y-[2px] right-0 w-[3px] bg-gradient-to-l from-[#ede7da]/85 to-transparent z-20 pointer-events-none"
      />

      {/* Loading Skeleton */}
      {!loaded && !failed && (
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[#e6e1d6] animate-pulse z-10"
        />
      )}

      {failed ? (
        <div className="w-full h-full flex flex-col justify-between p-5 bg-[#23211e] text-ivory">
          <span className="font-sans text-[9px] uppercase tracking-[0.22em] text-ivory/45">
            Lumora Edition
          </span>
          <div>
            <p className="font-serif text-lg leading-snug line-clamp-3">
              {title || "Untitled Volume"}
            </p>
            {author && (
              <p className="font-sans text-[10px] uppercase tracking-[0.16em] text-ivory/60 mt-2 truncate">
                {author}
              </p>
            )}
          </div>
        </div>
      ) : (
        <motion.img
          src={src}
          alt={title || "Book cover"}
          loading={lazy ? "lazy" : "eager"}
          crossOrigin={crossOrigin}
          style={imgStyle}
          onLoad={() => setLoaded(true)}
          onError={() => setFailed(true)}
          className={`w-full h-full object-cover transition-opacity duration-300 ${
            loaded ? "opacity-100" : "opacity-0"
          } ${imgClassName}`}
        />
      )}
    </div>
  );
}
