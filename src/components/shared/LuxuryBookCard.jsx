"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import { ArrowUpRight, Bookmark, Check, ShoppingBag } from "lucide-react";
import { useLumora } from "@/context/LumoraContext";
import {
  MOTION_EASE,
  useCoverTilt,
  useIsTouchDevice,
  usePrefersReducedMotion,
} from "@/lib/animation";
import BookCoverMedia from "@/components/shared/BookCoverMedia";

export default function LuxuryBookCard({
  book,
  variant = "archive",
  onInspect,
}) {
  const { isSaved, toggleSaveBook, addToCart } = useLumora();
  const isTouch = useIsTouchDevice();
  const reducedMotion = usePrefersReducedMotion();
  const enableTilt = !isTouch && !reducedMotion;

  const tilt = useCoverTilt(enableTilt, { maxTilt: 4.5, maxParallax: 4 });
  const [justAdded, setJustAdded] = useState(false);

  const saved = isSaved(book.id);
  const isSavedVariant = variant === "saved";

  const handleSaveClick = (e) => {
    e.preventDefault();
    e.stopPropagation();
    toggleSaveBook(book);
  };

  const handleAddClick = (e) => {
    e.preventDefault();
    e.stopPropagation();
    addToCart(book, 1);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1100);
  };

  const handleInspect = () => {
    if (onInspect) {
      onInspect(book);
    }
  };

  return (
    <motion.article
      initial={reducedMotion ? false : { opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.45, ease: MOTION_EASE.luxury }}
      className="group/card flex flex-col justify-between rounded-xl border border-near-black/10 bg-[#f9f8f4] p-4 transition-shadow duration-500 hover:shadow-[0_24px_54px_rgba(17,17,17,0.1)]"
    >
      <div>
        {/* Tactile 3D Cover Container */}
        <div
          className="relative w-full aspect-[2/3] mb-4"
          style={{ perspective: 1000 }}
        >
          <motion.div
            onMouseMove={tilt.onPointerMove}
            onMouseLeave={tilt.onPointerLeave}
            whileHover={enableTilt ? { y: -5 } : undefined}
            transition={{ duration: 0.35, ease: MOTION_EASE.luxury }}
            style={tilt.cardStyle}
            className="relative w-full h-full rounded-[4px] overflow-hidden shadow-[0_12px_28px_rgba(17,17,17,0.12)] group-hover/card:shadow-[0_22px_44px_rgba(17,17,17,0.18)] transition-shadow duration-500"
          >
            {onInspect ? (
              <button
                type="button"
                onClick={handleInspect}
                data-cursor="VIEW"
                aria-label={`Inspect ${book.title} by ${book.author}`}
                className="block w-full h-full text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-near-black"
              >
                <BookCoverMedia
                  src={book.coverImage}
                  title={book.title}
                  author={book.author}
                  imgStyle={tilt.imgStyle}
                  imgClassName="transition-transform duration-700 ease-out group-hover/card:scale-[1.04]"
                />
              </button>
            ) : (
              <Link
                href={`/books/${book.id}`}
                data-cursor="VIEW"
                aria-label={`View ${book.title} by ${book.author}`}
                className="block w-full h-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-near-black"
              >
                <BookCoverMedia
                  src={book.coverImage}
                  title={book.title}
                  author={book.author}
                  imgStyle={tilt.imgStyle}
                  imgClassName="transition-transform duration-700 ease-out group-hover/card:scale-[1.04]"
                />
              </Link>
            )}

            {/* Editorial Hover / Focus Reveal Strip (Desktop only, non-blocking) */}
            {!isTouch && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 z-30 p-3.5 bg-gradient-to-t from-near-black/90 via-near-black/65 to-transparent text-ivory opacity-0 translate-y-2 group-hover/card:opacity-100 group-hover/card:translate-y-0 group-focus-within/card:opacity-100 group-focus-within/card:translate-y-0 transition-all duration-300"
              >
                {book.description && (
                  <p className="font-sans text-[11px] leading-snug text-ivory/85 line-clamp-2 mb-2">
                    {book.description}
                  </p>
                )}
                <span className="inline-flex items-center gap-1 font-sans text-[9px] uppercase tracking-[0.2em] text-ivory">
                  View Edition <ArrowUpRight size={11} />
                </span>
              </div>
            )}
          </motion.div>
        </div>

        {/* Metadata */}
        <div className="flex items-center justify-between gap-2 mb-1.5">
          <span className="font-sans text-[9px] uppercase tracking-[0.18em] text-near-black/60 bg-near-black/5 px-2 py-0.5 rounded-sm">
            {book.genre || "Fiction"}
          </span>
          <span
            className="font-sans text-[11px] text-near-black/80"
            aria-label={`Rated ${book.rating || 4.5} out of 5`}
          >
            ★ {book.rating || 4.5}
          </span>
        </div>

        <Link
          href={`/books/${book.id}`}
          className="block focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-near-black rounded-sm"
        >
          <h2 className="lumora-link-underline font-serif text-xl leading-snug text-near-black line-clamp-1">
            {book.title}
          </h2>
        </Link>
        <p className="font-sans text-[11px] uppercase tracking-[0.14em] text-near-black/60 mt-0.5 truncate">
          {book.author}
        </p>

        {/* Touch/Mobile concise description so info is never gated behind hover */}
        {isTouch && !isSavedVariant && book.description && (
          <p className="font-sans text-xs text-near-black/65 line-clamp-2 mt-2">
            {book.description}
          </p>
        )}
      </div>

      {/* Tactile Action Bar */}
      <div className="flex items-center justify-between gap-2 pt-4 mt-4 border-t border-near-black/10">
        <span className="font-serif text-lg text-near-black">
          ${book.price ?? 24}
        </span>

        <div className="flex items-center gap-1.5">
          <motion.button
            type="button"
            onClick={handleSaveClick}
            whileTap={reducedMotion ? undefined : { scale: 0.9 }}
            aria-pressed={saved}
            aria-label={
              saved
                ? `Remove ${book.title} from saved books`
                : `Save ${book.title} to saved books`
            }
            className={`p-2 rounded-full border transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-near-black ${
              saved
                ? "border-near-black bg-near-black text-ivory"
                : "border-near-black/15 text-near-black/70 hover:text-near-black hover:bg-near-black/5"
            }`}
          >
            <Bookmark
              size={14}
              className={saved ? "fill-ivory text-ivory" : ""}
            />
          </motion.button>

          <motion.button
            type="button"
            onClick={handleAddClick}
            whileTap={reducedMotion ? undefined : { scale: 0.94 }}
            aria-label={`Add ${book.title} to cart`}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-near-black text-ivory font-sans text-[10px] uppercase tracking-[0.16em] hover:bg-black transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-near-black"
          >
            {justAdded ? (
              <>
                <Check size={12} />
                <span>Added</span>
              </>
            ) : (
              <>
                <ShoppingBag size={12} />
                <span>Add</span>
              </>
            )}
          </motion.button>
        </div>
      </div>
    </motion.article>
  );
}
