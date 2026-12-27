"use client";

import { useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { X, ArrowRight, Bookmark, ShoppingBag } from "lucide-react";
import { useLumora } from "@/context/LumoraContext";
import BookCoverMedia from "@/components/shared/BookCoverMedia";

export default function BookDetailDrawer({ book, onClose }) {
  const { isSaved, toggleSaveBook, addToCart, activeOverlay } = useLumora();

  useEffect(() => {
    if (!book) return;
    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [book, onClose]);

  useEffect(() => {
    if (typeof document === "undefined") return;
    if (book) {
      document.documentElement.classList.add("lenis-stopped");
      document.body.style.overflow = "hidden";
      window.__lenis?.stop();
    } else if (!activeOverlay) {
      document.documentElement.classList.remove("lenis-stopped");
      document.body.style.overflow = "";
      window.__lenis?.start();
    }

    return () => {
      if (book && !activeOverlay) {
        document.documentElement.classList.remove("lenis-stopped");
        document.body.style.overflow = "";
        window.__lenis?.start();
      }
    };
  }, [book, activeOverlay]);

  return (
    <AnimatePresence>
      {book && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-[120] bg-black/40 backdrop-blur-sm"
          />

          {/* Editorial Drawer */}
          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-label={`Details for ${book.title}`}
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 32, stiffness: 320 }}
            className="fixed top-0 right-0 z-[130] h-full w-full max-w-md bg-[#FAFAF8] text-near-black shadow-[0_0_80px_rgba(0,0,0,0.25)] flex flex-col border-l border-near-black/10"
          >
            {/* Header */}
            <div className="p-6 md:p-8 border-b border-near-black/10 flex items-center justify-between">
              <div>
                <span className="font-sans text-[10px] tracking-[0.25em] uppercase text-secondary-text block">
                  Archive Selection
                </span>
                <h2 className="font-serif text-2xl mt-0.5 line-clamp-1">
                  {book.title}
                </h2>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close book details"
                className="w-10 h-10 rounded-full border border-near-black/15 flex items-center justify-center text-near-black hover:bg-near-black hover:text-white transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-near-black"
                data-cursor="CLOSE"
              >
                <X size={18} strokeWidth={1.5} />
              </button>
            </div>

            {/* Scrollable Body */}
            <div
              data-lenis-prevent
              className="flex-1 overflow-y-auto overscroll-contain p-6 md:p-8 space-y-6"
            >
              <div className="flex justify-center">
                <div className="relative w-44 sm:w-48 aspect-[2/3] rounded-r-md rounded-l-xs overflow-hidden shadow-xl border-l-4 border-near-black/25 bg-white">
                  <BookCoverMedia
                    src={book.coverImage}
                    title={book.title}
                    author={book.author}
                    lazy={false}
                  />
                </div>
              </div>

              <div className="text-center space-y-2">
                <div className="flex items-center justify-center gap-3">
                  <span className="px-2.5 py-0.5 bg-near-black/5 rounded-sm font-sans text-[10px] uppercase tracking-[0.18em] text-near-black/70">
                    {book.genre || "Fiction"}
                  </span>
                  <span className="font-sans text-xs font-medium text-near-black">
                    ★ {book.rating || 4.5}
                  </span>
                </div>

                <h3 className="font-serif text-3xl leading-tight text-near-black">
                  {book.title}
                </h3>
                <p className="font-sans text-xs uppercase tracking-[0.2em] text-secondary-text">
                  {book.author || "Unknown Author"}
                </p>
              </div>

              <div className="w-12 h-[1px] bg-near-black/15 mx-auto" />

              <p className="font-sans text-sm leading-[1.7] text-near-black/80">
                {book.description ||
                  "A captivating literary work from the Lumora archive."}
              </p>
            </div>

            {/* Footer Actions */}
            <div className="p-6 md:p-8 border-t border-near-black/10 bg-white/70 backdrop-blur-md space-y-3">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    addToCart(book, 1);
                  }}
                  className="flex-1 py-3.5 px-5 bg-near-black text-ivory rounded-full font-sans text-xs uppercase tracking-[0.2em] font-medium hover:bg-black transition-all flex items-center justify-center gap-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-near-black"
                >
                  <ShoppingBag size={14} />
                  <span>Add to Cart • ${book.price || 24}</span>
                </button>

                <button
                  type="button"
                  onClick={() => toggleSaveBook(book)}
                  aria-label={
                    isSaved(book.id)
                      ? `Remove ${book.title} from saved books`
                      : `Save ${book.title} to saved books`
                  }
                  className={`p-3.5 rounded-full border border-near-black/20 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-near-black ${
                    isSaved(book.id)
                      ? "bg-near-black text-ivory border-near-black"
                      : "bg-white text-near-black hover:bg-near-black/5"
                  }`}
                >
                  <Bookmark
                    size={16}
                    className={isSaved(book.id) ? "fill-ivory" : ""}
                  />
                </button>
              </div>

              <Link
                href={`/books/${book.id}`}
                onClick={onClose}
                data-cursor="READ"
                className="group w-full py-3 border border-near-black/15 rounded-full font-sans text-xs uppercase tracking-[0.18em] text-near-black hover:bg-near-black/5 transition-colors flex items-center justify-center gap-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-near-black"
              >
                <span>Explore Full Edition</span>
                <ArrowRight
                  size={14}
                  className="group-hover:translate-x-1 transition-transform"
                />
              </Link>
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
