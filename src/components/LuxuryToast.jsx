"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useLumora } from "@/context/LumoraContext";
import { Check, Bookmark, ShoppingBag, User, Trash2, X } from "lucide-react";

export default function LuxuryToast() {
  const { toast, setToast } = useLumora();

  return (
    <div className="fixed bottom-8 right-8 z-[200] pointer-events-none flex flex-col gap-3">
      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: 30, scale: 0.9, filter: "blur(8px)" }}
            animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
            exit={{ opacity: 0, y: 15, scale: 0.92, filter: "blur(6px)" }}
            transition={{ type: "spring", stiffness: 400, damping: 30 }}
            className="pointer-events-auto flex items-center gap-3.5 bg-near-black/95 text-ivory backdrop-blur-xl border border-white/15 px-5 py-3.5 rounded-full shadow-[0_20px_50px_rgba(0,0,0,0.35)] min-w-[280px] max-w-md"
          >
            <div className="w-7 h-7 rounded-full bg-white/10 flex items-center justify-center flex-shrink-0 text-white">
              {toast.iconType === "bookmark" && <Bookmark size={13} className="fill-white" />}
              {toast.iconType === "cart" && <ShoppingBag size={13} />}
              {toast.iconType === "user" && <User size={13} />}
              {toast.iconType === "trash" && <Trash2 size={13} />}
              {(!toast.iconType || toast.iconType === "check") && <Check size={13} strokeWidth={2.5} />}
            </div>

            <div className="flex-1 pr-2 overflow-hidden">
              <div className="font-sans text-[11px] uppercase tracking-[0.18em] font-medium text-white/90 truncate">
                {toast.message}
              </div>
              {toast.subtitle && (
                <div className="font-serif italic text-xs text-white/60 truncate mt-0.5">
                  {toast.subtitle}
                </div>
              )}
            </div>

            <button
              onClick={() => setToast(null)}
              className="text-white/40 hover:text-white p-1 transition-colors"
            >
              <X size={13} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
