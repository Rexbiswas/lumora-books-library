"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ChevronRight } from "lucide-react";
import { MOTION_EASE, usePrefersReducedMotion } from "@/lib/animation";

export default function PageHeader({
  eyebrow,
  title,
  description,
  breadcrumbs = [],
  actions = null,
  theme = "light",
}) {
  const isDark = theme === "dark";
  const reducedMotion = usePrefersReducedMotion();

  return (
    <header
      className={`w-full pt-28 md:pt-36 pb-12 md:pb-16 px-6 md:px-12 border-b ${
        isDark
          ? "bg-near-black text-ivory border-ivory/10"
          : "bg-ivory text-near-black border-near-black/10"
      }`}
    >
      <div className="lumora-container">
        {breadcrumbs.length > 0 && (
          <nav aria-label="Breadcrumb" className="mb-6">
            <ol className="flex flex-wrap items-center gap-1.5 font-sans text-[10px] uppercase tracking-[0.2em]">
              {breadcrumbs.map((crumb, idx) => {
                const isLast = idx === breadcrumbs.length - 1;
                return (
                  <li key={crumb.label} className="flex items-center gap-1.5">
                    {crumb.href && !isLast ? (
                      <Link
                        href={crumb.href}
                        className={`transition-colors ${
                          isDark
                            ? "text-ivory/50 hover:text-ivory"
                            : "text-near-black/50 hover:text-near-black"
                        }`}
                      >
                        {crumb.label}
                      </Link>
                    ) : (
                      <span className={isDark ? "text-ivory/85" : "text-near-black/85"}>
                        {crumb.label}
                      </span>
                    )}
                    {!isLast && (
                      <ChevronRight
                        size={11}
                        className={isDark ? "text-ivory/30" : "text-near-black/30"}
                      />
                    )}
                  </li>
                );
              })}
            </ol>
          </nav>
        )}

        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <motion.div
            initial={reducedMotion ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: MOTION_EASE.luxury }}
            className="max-w-3xl"
          >
            {eyebrow && (
              <span
                className={`lumora-eyebrow block mb-3 ${
                  isDark ? "text-ivory/55" : "text-near-black/60"
                }`}
              >
                {eyebrow}
              </span>
            )}
            <h1 className="font-serif text-[clamp(2.5rem,5.5vw,4.75rem)] leading-[0.98] tracking-[-0.02em] font-normal">
              {title}
            </h1>
            {description && (
              <p
                className={`mt-5 font-sans text-sm md:text-base leading-[1.7] max-w-2xl ${
                  isDark ? "text-ivory/70" : "text-near-black/70"
                }`}
              >
                {description}
              </p>
            )}
          </motion.div>

          {actions && (
            <motion.div
              initial={reducedMotion ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.1, ease: MOTION_EASE.luxury }}
              className="flex-shrink-0"
            >
              {actions}
            </motion.div>
          )}
        </div>
      </div>
    </header>
  );
}
