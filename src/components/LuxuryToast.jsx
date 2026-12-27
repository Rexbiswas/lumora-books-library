"use client";

import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { useLumora } from "@/context/LumoraContext";
import { Check, Bookmark, ShoppingBag, User, Trash2, X, BookOpen } from "lucide-react";

export default function LuxuryToast() {
  const { toast, setToast } = useLumora();

  return (
    <div className="fixed bottom-4 inset-x-4 sm:inset-x-auto sm:bottom-6 sm:right-6 z-[200] pointer-events-none flex flex-col gap-3 items-center sm:items-end">
      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: 24, scale: 0.95, filter: "blur(8px)" }}
            animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
            exit={{
              opacity: 0,
              y: 12,
              scale: 0.95,
              filter: "blur(12px)",
              transition: { duration: 0.32, ease: [0.16, 1, 0.3, 1] },
            }}
            transition={{ type: "spring", stiffness: 380, damping: 30 }}
            className="pointer-events-auto w-full sm:w-[350px] bg-[#141413]/95 text-ivory backdrop-blur-xl border border-white/15 p-4 rounded-xl shadow-[0_24px_60px_rgba(0,0,0,0.45)]"
          >
            <div className="flex items-start gap-3.5">
              {toast.image ? (
                <div className="w-12 h-12 rounded-lg overflow-hidden border border-white/10 flex-shrink-0 bg-[#1f1e1c]">
                  <img
                    src={toast.image}
                    alt=""
                    className="w-full h-full object-cover"
                  />
                </div>
              ) : (
                <div className="w-10 h-10 rounded-lg bg-white/10 flex items-center justify-center flex-shrink-0 text-white">
                  {toast.iconType === "bookmark" && (
                    <Bookmark size={16} className="fill-white" />
                  )}
                  {toast.iconType === "cart" && <ShoppingBag size={16} />}
                  {toast.iconType === "user" && <User size={16} />}
                  {toast.iconType === "trash" && <Trash2 size={16} />}
                  {toast.iconType === "book" && <BookOpen size={16} />}
                  {(!toast.iconType || toast.iconType === "check") && (
                    <Check size={16} strokeWidth={2.5} />
                  )}
                </div>
              )}

              <div className="flex-1 min-w-0 pr-1">
                <div className="font-sans text-[13px] leading-snug font-semibold text-white">
                  {toast.message}
                </div>
                {toast.subtitle && (
                  <div className="font-sans text-xs text-white/60 mt-1 line-clamp-2">
                    {toast.subtitle}
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={() => setToast(null)}
                aria-label="Dismiss notification"
                className="text-white/45 hover:text-white p-1 -mt-1 -mr-1 transition-colors flex-shrink-0"
              >
                <X size={14} />
              </button>
            </div>

            {toast.actionLabel && toast.actionHref && (
              <Link
                href={toast.actionHref}
                onClick={() => setToast(null)}
                className="mt-3.5 block w-full py-2.5 px-4 rounded-lg border border-white/25 text-center font-sans text-[11px] uppercase tracking-[0.2em] font-medium text-white hover:bg-white hover:text-near-black transition-colors"
              >
                {toast.actionLabel}
              </Link>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
