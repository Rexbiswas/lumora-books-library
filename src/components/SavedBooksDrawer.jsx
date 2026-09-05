"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useLumora } from "@/context/LumoraContext";
import { X, Bookmark, Trash2, ShoppingBag, ArrowRight, Sparkles } from "lucide-react";
import Link from "next/link";

export default function SavedBooksDrawer() {
  const { savedBooks, toggleSaveBook, addToCart, moveAllSavedToCart, activeOverlay, closeOverlay } = useLumora();
  const isOpen = activeOverlay === "saved";

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeOverlay}
            className="fixed inset-0 z-[120] bg-black/40 backdrop-blur-sm"
          />

          {/* Drawer */}
          <motion.aside
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 32, stiffness: 320 }}
            className="fixed top-0 right-0 z-[130] h-full w-full max-w-md bg-[#FAFAF8] text-near-black shadow-[0_0_80px_rgba(0,0,0,0.25)] flex flex-col border-l border-near-black/10"
          >
            {/* Header */}
            <div className="p-6 md:p-8 border-b border-near-black/10 flex items-center justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-near-black animate-pulse" />
                  <span className="font-sans text-[10px] tracking-[0.25em] uppercase text-secondary-text">
                    Personal Anthology
                  </span>
                </div>
                <h2 className="font-serif text-2xl md:text-3xl mt-1">
                  Saved Books ({savedBooks.length})
                </h2>
              </div>

              <motion.button
                whileHover={{ rotate: 90 }}
                whileTap={{ scale: 0.9 }}
                onClick={closeOverlay}
                className="w-10 h-10 rounded-full border border-near-black/15 flex items-center justify-center text-near-black hover:bg-near-black hover:text-white transition-colors"
                data-cursor="CLOSE"
              >
                <X size={18} strokeWidth={1.5} />
              </motion.button>
            </div>

            {/* Content List */}
            <div 
              data-lenis-prevent
              className="flex-1 overflow-y-auto overscroll-contain p-6 md:p-8 space-y-6"
            >
              {savedBooks.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center px-4 py-16">
                  <div className="w-16 h-16 rounded-full bg-near-black/5 flex items-center justify-center mb-6">
                    <Bookmark size={24} className="text-secondary-text" strokeWidth={1.2} />
                  </div>
                  <h3 className="font-serif text-2xl mb-2">Your shelf is quiet</h3>
                  <p className="font-sans text-xs text-secondary-text leading-relaxed max-w-xs mb-8">
                    Curate your reading journey. Explore our featured archives and bookmark the stories that speak to you.
                  </p>
                  <button
                    onClick={closeOverlay}
                    className="px-6 py-3 rounded-full bg-near-black text-ivory text-xs font-sans uppercase tracking-widest hover:bg-black transition-all hover:scale-105"
                  >
                    Explore Library
                  </button>
                </div>
              ) : (
                <>
                  <div className="flex items-center justify-between text-xs font-sans text-secondary-text pb-2 border-b border-near-black/5">
                    <span>Curated Pieces</span>
                    <button
                      onClick={moveAllSavedToCart}
                      className="text-near-black hover:opacity-70 flex items-center gap-1 font-medium underline underline-offset-4 tracking-wider uppercase text-[10px]"
                    >
                      <Sparkles size={12} />
                      Move All to Bag
                    </button>
                  </div>

                  {savedBooks.map((book) => (
                    <motion.div
                      key={book.id}
                      layout
                      initial={{ opacity: 0, y: 15 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      className="group relative flex gap-4 p-4 rounded-xl bg-white/70 border border-near-black/5 hover:border-near-black/20 hover:shadow-md transition-all duration-300"
                    >
                      {/* Thumbnail */}
                      <Link
                        href={`/books/${book.id}`}
                        onClick={closeOverlay}
                        className="relative w-20 aspect-[2/3] rounded-r-md rounded-l-xs overflow-hidden shadow-md flex-shrink-0 bg-near-black/5 border-l-2 border-near-black/30"
                      >
                        <img
                          src={book.coverImage}
                          alt={book.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                      </Link>

                      {/* Info */}
                      <div className="flex-1 flex flex-col justify-between min-w-0">
                        <div>
                          <div className="flex items-start justify-between gap-2">
                            <span className="text-[10px] font-sans uppercase tracking-widest text-secondary-text">
                              {book.genre || "Fiction"}
                            </span>
                            <span className="font-serif font-medium text-sm">
                              ${book.price || 24}
                            </span>
                          </div>

                          <Link
                            href={`/books/${book.id}`}
                            onClick={closeOverlay}
                            className="font-serif text-lg leading-snug line-clamp-1 group-hover:text-black/80 transition-colors mt-0.5 block"
                          >
                            {book.title}
                          </Link>
                          <p className="font-sans text-xs text-secondary-text truncate">
                            {book.author}
                          </p>
                        </div>

                        {/* Actions */}
                        <div className="flex items-center justify-between pt-3 mt-2 border-t border-near-black/5">
                          <button
                            onClick={() => {
                              addToCart(book, 1);
                            }}
                            className="inline-flex items-center gap-1.5 text-[11px] font-sans uppercase tracking-wider text-near-black font-medium hover:opacity-75 transition-opacity"
                          >
                            <ShoppingBag size={13} />
                            Add to Bag
                          </button>

                          <button
                            onClick={() => toggleSaveBook(book)}
                            className="text-near-black/30 hover:text-red-500 p-1 transition-colors"
                            title="Remove from saved"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </>
              )}
            </div>

            {/* Footer */}
            {savedBooks.length > 0 && (
              <div className="p-6 md:p-8 border-t border-near-black/10 bg-white/50 backdrop-blur-md flex gap-3">
                <button
                  onClick={moveAllSavedToCart}
                  className="flex-1 py-3.5 px-4 bg-near-black text-ivory rounded-full font-sans text-xs uppercase tracking-[0.2em] font-medium hover:bg-black transition-all flex items-center justify-center gap-2 hover:gap-3"
                >
                  <span>Acquire All</span>
                  <ArrowRight size={14} />
                </button>
                <button
                  onClick={closeOverlay}
                  className="px-5 py-3.5 border border-near-black/20 rounded-full font-sans text-xs uppercase tracking-[0.15em] hover:bg-near-black/5 transition-colors"
                >
                  Continue
                </button>
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
