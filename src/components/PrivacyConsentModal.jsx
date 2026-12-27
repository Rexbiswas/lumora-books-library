"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { MOTION_EASE, useIsHydrated, usePrefersReducedMotion } from "@/lib/animation";
import { useLumora } from "@/context/LumoraContext";

const STORAGE_KEY = "lumora_privacy_consent";

export default function PrivacyConsentModal({ isReady, onComplete }) {
  const isHydrated = useIsHydrated();
  const reducedMotion = usePrefersReducedMotion();
  const { showToast } = useLumora();
  const [visible, setVisible] = useState(false);
  const [activeTab, setActiveTab] = useState(null); // null | 'settings' | 'privacy' | 'legal'
  const [analyticsEnabled, setAnalyticsEnabled] = useState(true);
  const [personalizationEnabled, setPersonalizationEnabled] = useState(true);
  const hasTriggeredWelcomeRef = useRef(false);

  const triggerWelcomeToast = useCallback(() => {
    if (hasTriggeredWelcomeRef.current) return;
    hasTriggeredWelcomeRef.current = true;
    showToast(
      "Are you ready for a new story?",
      "Explore curated editions in our archive.",
      "book",
      {
        actionLabel: "Explore the Archive",
        actionHref: "/archive",
        persist: true,
      }
    );
  }, [showToast]);

  useEffect(() => {
    if (!isHydrated || !isReady) return;

    try {
      const existing = localStorage.getItem(STORAGE_KEY);
      if (existing) {
        onComplete?.();
        const t = setTimeout(() => triggerWelcomeToast(), 450);
        return () => clearTimeout(t);
      }
    } catch {
      // If storage is unavailable, still show consent once
    }

    const timer = setTimeout(() => {
      setVisible(true);
    }, 120);

    return () => clearTimeout(timer);
  }, [isHydrated, isReady, onComplete, triggerWelcomeToast]);

  // Lock background scroll while modal is blocking site entry
  useEffect(() => {
    if (typeof document === "undefined") return;
    if (visible) {
      document.documentElement.classList.add("lenis-stopped");
      document.body.style.overflow = "hidden";
      window.__lenis?.stop();
    } else {
      document.documentElement.classList.remove("lenis-stopped");
      document.body.style.overflow = "";
      window.__lenis?.start();
    }
    return () => {
      document.documentElement.classList.remove("lenis-stopped");
      document.body.style.overflow = "";
      window.__lenis?.start();
    };
  }, [visible]);

  const saveConsent = (status, prefs) => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          status,
          ...prefs,
          updatedAt: new Date().toISOString(),
        })
      );
    } catch {
      // Ignore storage write errors
    }
    setVisible(false);
    onComplete?.();
    setTimeout(() => triggerWelcomeToast(), 350);
  };

  const handleRefuse = () => {
    saveConsent("refused", {
      essential: true,
      analytics: false,
      personalization: false,
    });
  };

  const handleAcceptAll = () => {
    saveConsent("accepted", {
      essential: true,
      analytics: true,
      personalization: true,
    });
  };

  const handleSaveCustom = () => {
    saveConsent("custom", {
      essential: true,
      analytics: analyticsEnabled,
      personalization: personalizationEnabled,
    });
  };

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="lumora-privacy-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reducedMotion ? 0.12 : 0.35, ease: MOTION_EASE.luxury }}
          className="fixed inset-0 z-[150] bg-black/55 backdrop-blur-md flex items-center justify-center p-4 sm:p-6"
        >
          <motion.div
            initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 20, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: reducedMotion ? 0.12 : 0.4, ease: MOTION_EASE.luxury }}
            className="w-full max-w-[660px] max-h-[90dvh] overflow-y-auto overscroll-contain rounded-2xl bg-white text-[#111111] p-5 sm:p-8 md:p-10 shadow-[0_32px_90px_rgba(0,0,0,0.4)]"
          >
            {/* Brand Mark */}
            <div className="mb-6 flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-md bg-[#111111] text-white flex items-center justify-center font-serif text-xl font-semibold tracking-tight">
                L
              </div>
              <span className="font-serif text-xl tracking-wide text-[#111111]">
                Lumora
              </span>
            </div>

            <h2
              id="lumora-privacy-title"
              className="font-sans text-xl sm:text-2xl font-bold tracking-tight text-[#111111] mb-3"
            >
              Privacy Settings
            </h2>

            <p className="font-sans text-[13px] sm:text-sm leading-[1.6] text-[#222222]/85 mb-5">
              We use cookies and other technologies to make our website work. We also use optional technologies to help us improve it, display personalized content and provide you with an unforgettable experience. For more detailed information about the technologies we use, please see our Cookies policy.
            </p>

            {/* Policy & Settings Links */}
            <div className="flex flex-wrap items-center gap-5 font-sans text-xs text-[#222222]/80 mb-6">
              <button
                type="button"
                onClick={() => setActiveTab((t) => (t === "privacy" ? null : "privacy"))}
                className={`hover:text-black transition-colors ${
                  activeTab === "privacy" ? "font-semibold text-black underline underline-offset-4" : ""
                }`}
              >
                Privacy Policy
              </button>
              <button
                type="button"
                onClick={() => setActiveTab((t) => (t === "legal" ? null : "legal"))}
                className={`hover:text-black transition-colors ${
                  activeTab === "legal" ? "font-semibold text-black underline underline-offset-4" : ""
                }`}
              >
                Legal Notice
              </button>
              <button
                type="button"
                onClick={() => setActiveTab((t) => (t === "settings" ? null : "settings"))}
                className={`hover:text-black transition-colors ${
                  activeTab === "settings" ? "font-semibold text-black underline underline-offset-4" : ""
                }`}
              >
                Settings
              </button>
            </div>

            {/* Expandable Details / Settings Panel */}
            {activeTab === "privacy" && (
              <div className="mb-6 rounded-xl bg-[#f7f7f5] border border-black/10 p-4 font-sans text-xs leading-relaxed text-[#222222]/80">
                Lumora stores essential session and reading-preference data locally or in your authenticated account to keep your saved books and cart intact. Optional analytics are disabled if you choose Refuse.
              </div>
            )}

            {activeTab === "legal" && (
              <div className="mb-6 rounded-xl bg-[#f7f7f5] border border-black/10 p-4 font-sans text-xs leading-relaxed text-[#222222]/80">
                Lumora Books Library — Editorial Digital Reading Platform. Contact: hello@lumora.com.
              </div>
            )}

            {activeTab === "settings" && (
              <div className="mb-6 rounded-xl bg-[#f7f7f5] border border-black/10 p-4 space-y-3 font-sans text-xs">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-semibold text-[#111111]">Essential Technologies</p>
                    <p className="text-[#222222]/65">Required for navigation, cart, and security.</p>
                  </div>
                  <span className="text-[10px] uppercase tracking-widest text-black/55 font-medium">
                    Always Active
                  </span>
                </div>

                <label className="flex items-center justify-between cursor-pointer pt-2 border-t border-black/10">
                  <div>
                    <p className="font-semibold text-[#111111]">Analytics</p>
                    <p className="text-[#222222]/65">Helps us improve library performance.</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={analyticsEnabled}
                    onChange={(e) => setAnalyticsEnabled(e.target.checked)}
                    className="w-4 h-4 accent-black"
                  />
                </label>

                <label className="flex items-center justify-between cursor-pointer pt-2 border-t border-black/10">
                  <div>
                    <p className="font-semibold text-[#111111]">Personalization</p>
                    <p className="text-[#222222]/65">Tailors mood and book recommendations.</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={personalizationEnabled}
                    onChange={(e) => setPersonalizationEnabled(e.target.checked)}
                    className="w-4 h-4 accent-black"
                  />
                </label>

                <div className="pt-2 flex justify-end">
                  <button
                    type="button"
                    onClick={handleSaveCustom}
                    className="px-4 py-2 rounded-lg border border-black text-black font-semibold text-xs hover:bg-black hover:text-white transition-colors"
                  >
                    Save Preferences
                  </button>
                </div>
              </div>
            )}

            {/* Primary Action Buttons */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
              <button
                type="button"
                onClick={handleRefuse}
                className="w-full py-3.5 px-6 rounded-lg bg-[#0a0a0a] text-white font-sans text-sm font-semibold hover:bg-black/85 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black"
              >
                Refuse
              </button>
              <button
                type="button"
                onClick={handleAcceptAll}
                className="w-full py-3.5 px-6 rounded-lg bg-[#0a0a0a] text-white font-sans text-sm font-semibold hover:bg-black/85 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black"
              >
                Accept all
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
