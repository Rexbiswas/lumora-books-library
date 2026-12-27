"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useLumora } from "@/context/LumoraContext";
import { X, Plus, Minus, Trash2, ArrowRight, ShieldCheck, CheckCircle2, Sparkles, ShoppingBag } from "lucide-react";
import Link from "next/link";

export default function CartDrawer() {
  const { cart, cartCount, cartTotal, updateCartQty, removeFromCart, clearCart, activeOverlay, closeOverlay } = useLumora();
  const isOpen = activeOverlay === "cart";

  const [promoCode, setPromoCode] = useState("");
  const [discountApplied, setDiscountApplied] = useState(false);
  const [checkoutState, setCheckoutState] = useState("idle"); // 'idle' | 'processing' | 'success'

  const discountAmount = discountApplied ? Math.min(10, cartTotal) : 0;
  const shipping = cartTotal > 50 || cartTotal === 0 ? 0 : 4.5;
  const finalTotal = Math.max(0, cartTotal - discountAmount + (cart.length > 0 ? shipping : 0));

  const handleApplyPromo = (e) => {
    e.preventDefault();
    if (promoCode.trim().toUpperCase() === "LUMORA" || promoCode.trim().toUpperCase() === "FIRST10") {
      setDiscountApplied(true);
    }
  };

  const handleCheckout = () => {
    if (cart.length === 0) return;
    setCheckoutState("processing");
    setTimeout(() => {
      setCheckoutState("success");
      clearCart();
    }, 1400);
  };

  const resetAndClose = () => {
    setCheckoutState("idle");
    setDiscountApplied(false);
    setPromoCode("");
    closeOverlay();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={resetAndClose}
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
                  <span className="w-2 h-2 rounded-full bg-emerald-600 animate-pulse" />
                  <span className="font-sans text-[10px] tracking-[0.25em] uppercase text-secondary-text">
                    Curated Acquisitions
                  </span>
                </div>
                <h2 className="font-serif text-2xl md:text-3xl mt-1">
                  Shopping Bag ({cartCount})
                </h2>
              </div>

              <motion.button
                whileHover={{ rotate: 90 }}
                whileTap={{ scale: 0.9 }}
                onClick={resetAndClose}
                aria-label="Close shopping cart"
                className="w-10 h-10 rounded-full border border-near-black/15 flex items-center justify-center text-near-black hover:bg-near-black hover:text-white transition-colors"
                data-cursor="CLOSE"
              >
                <X size={18} strokeWidth={1.5} />
              </motion.button>
            </div>

            {/* Main Body */}
            {checkoutState === "success" ? (
              <div className="flex-1 flex flex-col items-center justify-center text-center p-8">
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: "spring", damping: 15 }}
                  className="w-20 h-20 rounded-full bg-emerald-500/10 text-emerald-600 flex items-center justify-center mb-6"
                >
                  <CheckCircle2 size={42} strokeWidth={1.5} />
                </motion.div>
                <span className="font-sans text-[10px] tracking-[0.3em] uppercase text-emerald-700 mb-2 font-medium">
                  Order Confirmed
                </span>
                <h3 className="font-serif text-3xl md:text-4xl mb-3">
                  A New Story Begins
                </h3>
                <p className="font-sans text-xs text-secondary-text leading-relaxed max-w-xs mb-8">
                  Your physical editions are being bound and packaged with archival silk wraps. A confirmation has been registered to your Curator Dossier.
                </p>
                <button
                  onClick={resetAndClose}
                  className="px-8 py-3.5 rounded-full bg-near-black text-ivory text-xs font-sans uppercase tracking-[0.2em] hover:bg-black transition-transform hover:scale-105"
                >
                  Back to Library
                </button>
              </div>
            ) : (
              <>
                {/* Scrollable Items */}
                <div 
                  data-lenis-prevent
                  className="flex-1 overflow-y-auto overscroll-contain p-6 md:p-8 space-y-6"
                >
                  {cart.length === 0 ? (
                    <div className="h-full flex flex-col items-center justify-center text-center px-4 py-16">
                      <div className="w-16 h-16 rounded-full bg-near-black/5 flex items-center justify-center mb-6 text-secondary-text">
                        <ShoppingBag size={24} strokeWidth={1.2} />
                      </div>
                      <h3 className="font-serif text-2xl mb-2">Your bag is empty</h3>
                      <p className="font-sans text-xs text-secondary-text leading-relaxed max-w-xs mb-8">
                        Explore handpicked masterworks across metaphysical fiction, sci-fi, and timeless essays.
                      </p>
                      <button
                        onClick={resetAndClose}
                        className="px-6 py-3 rounded-full bg-near-black text-ivory text-xs font-sans uppercase tracking-widest hover:bg-black transition-all hover:scale-105"
                      >
                        Explore Books
                      </button>
                    </div>
                  ) : (
                    <>
                      {/* Complimentary Shipping Notice */}
                      <div className="p-3.5 rounded-xl bg-white/80 border border-near-black/5 flex items-center gap-3">
                        <Sparkles size={16} className="text-near-black flex-shrink-0" />
                        <div className="text-xs font-sans">
                          {cartTotal >= 50 ? (
                            <span className="text-emerald-700 font-medium">
                              Complimentary Archival Shipping unlocked
                            </span>
                          ) : (
                            <span className="text-secondary-text">
                              Add <strong className="text-near-black">${(50 - cartTotal).toFixed(2)}</strong> more for complimentary archival delivery
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Items */}
                      {cart.map((item) => (
                        <motion.div
                          key={item.id}
                          layout
                          initial={{ opacity: 0, y: 15 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, scale: 0.95 }}
                          className="flex gap-4 p-4 rounded-xl bg-white/70 border border-near-black/5 hover:border-near-black/20 transition-all duration-300"
                        >
                          <Link
                            href={`/books/${item.id}`}
                            onClick={resetAndClose}
                            className="relative w-18 aspect-[2/3] rounded-r-md rounded-l-xs overflow-hidden shadow-md flex-shrink-0 bg-near-black/5 border-l-2 border-near-black/30"
                          >
                            <img
                              src={item.coverImage}
                              alt={item.title}
                              className="w-full h-full object-cover"
                            />
                          </Link>

                          <div className="flex-1 flex flex-col justify-between min-w-0">
                            <div>
                              <div className="flex items-start justify-between gap-2">
                                <span className="text-[10px] font-sans uppercase tracking-widest text-secondary-text">
                                  {item.genre || "First Edition"}
                                </span>
                                <span className="font-serif font-medium text-sm">
                                  ${((item.price || 24) * item.quantity).toFixed(2)}
                                </span>
                              </div>

                              <h4 className="font-serif text-lg leading-snug line-clamp-1 mt-0.5">
                                {item.title}
                              </h4>
                              <p className="font-sans text-xs text-secondary-text truncate">
                                {item.author}
                              </p>
                            </div>

                            {/* Stepper & Remove */}
                            <div className="flex items-center justify-between pt-3 mt-2 border-t border-near-black/5">
                              <div className="flex items-center border border-near-black/20 rounded-full overflow-hidden bg-white">
                                <button
                                  onClick={() => updateCartQty(item.id, -1)}
                                  aria-label={`Decrease quantity of ${item.title}`}
                                  className="w-7 h-7 flex items-center justify-center hover:bg-near-black/10 transition-colors"
                                >
                                  <Minus size={11} />
                                </button>
                                <span className="w-8 text-center text-xs font-sans font-medium">
                                  {item.quantity}
                                </span>
                                <button
                                  onClick={() => updateCartQty(item.id, 1)}
                                  aria-label={`Increase quantity of ${item.title}`}
                                  className="w-7 h-7 flex items-center justify-center hover:bg-near-black/10 transition-colors"
                                >
                                  <Plus size={11} />
                                </button>
                              </div>

                              <button
                                onClick={() => removeFromCart(item.id)}
                                aria-label={`Remove ${item.title} from cart`}
                                className="text-near-black/30 hover:text-red-500 p-1.5 transition-colors"
                                title="Remove title"
                              >
                                <Trash2 size={14} />
                              </button>
                            </div>
                          </div>
                        </motion.div>
                      ))}

                      {/* Promo Section */}
                      <form onSubmit={handleApplyPromo} className="pt-2">
                        <div className="flex gap-2">
                          <input
                            type="text"
                            placeholder="Promo (try LUMORA)"
                            value={promoCode}
                            onChange={(e) => setPromoCode(e.target.value)}
                            className="flex-1 px-4 py-2.5 rounded-full border border-near-black/15 bg-white text-xs font-sans focus:outline-none focus:border-near-black transition-colors"
                          />
                          <button
                            type="submit"
                            className="px-5 py-2.5 rounded-full border border-near-black/20 text-xs font-sans uppercase tracking-wider hover:bg-near-black hover:text-white transition-all"
                          >
                            Apply
                          </button>
                        </div>
                        {discountApplied && (
                          <div className="text-[11px] text-emerald-700 font-sans tracking-wide mt-1.5 px-3">
                            ✓ $10.00 Collector privilege applied
                          </div>
                        )}
                      </form>
                    </>
                  )}
                </div>

                {/* Footer with Calculations */}
                {cart.length > 0 && (
                  <div className="p-6 md:p-8 border-t border-near-black/10 bg-white/70 backdrop-blur-md space-y-4">
                    <div className="space-y-2 text-xs font-sans">
                      <div className="flex justify-between text-secondary-text">
                        <span>Subtotal</span>
                        <span className="text-near-black font-medium">${cartTotal.toFixed(2)}</span>
                      </div>
                      {discountApplied && (
                        <div className="flex justify-between text-emerald-700">
                          <span>Collector Voucher</span>
                          <span>-${discountAmount.toFixed(2)}</span>
                        </div>
                      )}
                      <div className="flex justify-between text-secondary-text">
                        <span>Archival Shipping</span>
                        <span className="text-near-black font-medium">
                          {shipping === 0 ? "Complimentary" : `$${shipping.toFixed(2)}`}
                        </span>
                      </div>
                      <div className="flex justify-between text-sm font-serif pt-2 border-t border-near-black/10 font-medium">
                        <span>Estimated Total</span>
                        <span className="text-lg">${finalTotal.toFixed(2)}</span>
                      </div>
                    </div>

                    <button
                      onClick={handleCheckout}
                      disabled={checkoutState === "processing"}
                      className="w-full py-4 bg-near-black text-ivory rounded-full font-sans text-xs uppercase tracking-[0.2em] font-medium hover:bg-black transition-all flex items-center justify-center gap-2 hover:gap-3 disabled:opacity-50"
                    >
                      {checkoutState === "processing" ? (
                        <span className="inline-flex items-center gap-2">
                          <span className="w-3 h-3 border-2 border-ivory border-t-transparent rounded-full animate-spin" />
                          Securing Volume...
                        </span>
                      ) : (
                        <>
                          <span>Complete Acquisition</span>
                          <ArrowRight size={14} />
                        </>
                      )}
                    </button>

                    <div className="flex items-center justify-center gap-2 text-[10px] font-sans text-secondary-text text-center">
                      <ShieldCheck size={13} />
                      <span>Insured delivery • 30-day museum-grade return guarantee</span>
                    </div>
                  </div>
                )}
              </>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
