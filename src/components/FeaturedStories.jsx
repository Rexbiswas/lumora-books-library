"use client";

import { useEffect, useState, useRef } from "react";
import { AnimatePresence, motion, useMotionValue, useSpring } from "framer-motion";
import Link from "next/link";
import { fetchBooks } from "@/lib/api";
import { ArrowRight, ArrowLeft, Bookmark, MousePointer2, ShoppingBag } from "lucide-react";
import { useLumora } from "@/context/LumoraContext";
import { Swiper, SwiperSlide } from "swiper/react";
import {
  EffectCoverflow,
  Autoplay,
  Navigation,
  Mousewheel,
  Keyboard,
} from "swiper/modules";
import {
  MOTION_EASE,
  extractDominantBookTint,
  setupSectionHeadingReveal,
  useIsTouchDevice,
  usePrefersReducedMotion,
} from "@/lib/animation";
import BookCard from "./BookCard";
import CarouselProgressRing, { CAROUSEL_RING_CIRCUMFERENCE } from "./CarouselProgressRing";

const NAV_MAGNET_SPRING = { stiffness: 320, damping: 24, mass: 0.3 };

function MagneticNavButton({
  onClick,
  ariaLabel,
  enableMagnetic,
  className,
  children,
}) {
  const btnRef = useRef(null);
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const x = useSpring(rawX, NAV_MAGNET_SPRING);
  const y = useSpring(rawY, NAV_MAGNET_SPRING);

  const handleMouseMove = (e) => {
    if (!enableMagnetic || !btnRef.current) return;
    const rect = btnRef.current.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const normX = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    const normY = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    rawX.set(normX * 3);
    rawY.set(normY * 2.5);
  };

  const handleMouseLeave = () => {
    rawX.set(0);
    rawY.set(0);
  };

  return (
    <motion.button
      ref={btnRef}
      type="button"
      onClick={onClick}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={enableMagnetic ? { x, y } : undefined}
      whileTap={{ scale: 0.94 }}
      aria-label={ariaLabel}
      className={className}
    >
      {children}
    </motion.button>
  );
}

export default function FeaturedStories() {
  const [books, setBooks] = useState([]);
  const [loadingBooks, setLoadingBooks] = useState(true);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isAutoPlay, setIsAutoPlay] = useState(true);
  const [activeTint, setActiveTint] = useState(null);

  const sectionRef = useRef(null);
  const swiperRef = useRef(null);
  const progressCircleRef = useRef(null);

  const { isSaved, toggleSaveBook, addToCart } = useLumora();
  const reducedMotion = usePrefersReducedMotion();
  const isTouch = useIsTouchDevice();
  const enableMagnetic = !isTouch && !reducedMotion;

  useEffect(() => {
    return setupSectionHeadingReveal(sectionRef.current, {
      eyebrowSelector: ".featured-eyebrow",
      headingSelector: ".featured-heading",
      leadSelector: ".featured-lead",
      start: "top 80%",
    });
  }, []);

  useEffect(() => {
    let active = true;
    async function loadBooks() {
      const data = await fetchBooks("subject:fiction+best+seller", 8);
      if (!active) return;
      setBooks(data);
      if (data.length > 0) setActiveIndex(0);
      setLoadingBooks(false);
    }
    loadBooks();
    return () => {
      active = false;
    };
  }, []);

  const activeBook = books.length > 0 ? books[activeIndex % books.length] : null;
  const activeCoverUrl = activeBook?.coverImage;

  useEffect(() => {
    if (!activeCoverUrl) return;
    let cancelled = false;
    extractDominantBookTint(activeCoverUrl).then((tint) => {
      if (!cancelled) {
        setActiveTint(tint);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [activeCoverUrl]);

  const handleNext = () => {
    swiperRef.current?.slideNext();
  };

  const handlePrev = () => {
    swiperRef.current?.slidePrev();
  };

  const goToSlide = (idx) => {
    if (!swiperRef.current) return;
    if (books.length > 2) {
      swiperRef.current.slideToLoop(idx);
    } else {
      swiperRef.current.slideTo(idx);
    }
  };

  const toggleAutoPlay = () => {
    if (reducedMotion || !swiperRef.current?.autoplay) return;
    if (isAutoPlay) {
      swiperRef.current.autoplay.stop();
      setIsAutoPlay(false);
    } else {
      swiperRef.current.autoplay.start();
      setIsAutoPlay(true);
    }
  };

  const effectiveAutoPlay = isAutoPlay && !reducedMotion;

  return (
    <section
      id="featured-stories"
      ref={sectionRef}
      aria-roledescription="carousel"
      aria-label="Featured Stories"
      className="relative w-full min-h-screen bg-[#f3efe6] flex flex-col justify-between py-16 md:py-20 px-6 md:px-12 overflow-hidden selection:bg-near-black selection:text-ivory"
    >
      {/* Dynamic Atmospheric Cover Tint */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-700"
        style={{
          background: activeTint
            ? `radial-gradient(ellipse at 50% 44%, ${activeTint}, transparent 72%)`
            : "none",
          opacity: activeTint ? 1 : 0,
        }}
      />

      {/* Top Header */}
      <header className="lumora-container relative flex flex-col md:flex-row justify-between items-start md:items-end gap-5 md:gap-6 z-20">
        <div className="w-full md:w-auto flex items-start justify-between gap-4">
          <div className="flex flex-col md:flex-row items-start md:items-center gap-4 md:gap-12">
            <div>
              <span className="featured-eyebrow lumora-eyebrow text-near-black/65 block">
                Curated For You
              </span>
              <h2 className="featured-heading lumora-section-title text-near-black mt-1.5">
                Featured
                <br />
                Stories
              </h2>
            </div>
            <p className="featured-lead max-w-xs sm:max-w-[230px] lumora-editorial-lead text-near-black/75 border-l border-near-black/20 pl-4">
              Handpicked books that inspire, challenge and stay with you forever.
            </p>
          </div>

          <div className="flex md:hidden items-center gap-2.5 pt-1 flex-shrink-0">
            <CarouselProgressRing
              circleRef={progressCircleRef}
              isPlaying={effectiveAutoPlay}
              reducedMotion={reducedMotion}
              onToggle={toggleAutoPlay}
            />
          </div>
        </div>

        <div className="hidden md:flex items-center gap-3">
          <span className="font-sans text-[10px] tracking-[0.22em] text-near-black/55 uppercase font-medium">
            {effectiveAutoPlay ? "Auto Play" : "Paused"}
          </span>
          <CarouselProgressRing
            circleRef={progressCircleRef}
            isPlaying={effectiveAutoPlay}
            reducedMotion={reducedMotion}
            onToggle={toggleAutoPlay}
          />
        </div>
      </header>

      {/* Gallery Coverflow Stage + Editorial Exhibition Placard */}
      <div className="relative flex-1 w-full flex flex-col items-center justify-center my-4 md:my-8 z-10">
        {loadingBooks ? (
          <div
            aria-busy="true"
            aria-label="Loading featured stories"
            className="w-full max-w-md mx-auto flex flex-col items-center py-8"
          >
            <div className="w-[215px] sm:w-[250px] aspect-[2/3] rounded bg-[#e6e1d6] animate-pulse shadow-md" />
            <div className="w-64 h-4 rounded bg-near-black/10 animate-pulse mt-8" />
            <div className="w-40 h-3 rounded bg-near-black/10 animate-pulse mt-3" />
          </div>
        ) : books.length > 0 ? (
          <>
            <div
              data-cursor="DRAG"
              className="w-[calc(100%+3rem)] md:w-[calc(100%+6rem)] -mx-6 md:-mx-12 overflow-x-clip overflow-y-visible py-5 md:py-10 [mask-image:linear-gradient(to_right,transparent,black_10%,black_90%,transparent)] sm:[mask-image:none]"
            >
              <Swiper
                grabCursor={true}
                effect="coverflow"
                centeredSlides={true}
                slidesPerView="auto"
                speed={reducedMotion ? 0 : isTouch ? 560 : 820}
                watchSlidesProgress={true}
                followFinger={true}
                threshold={6}
                touchAngle={45}
                longSwipesRatio={0.35}
                preventClicks={true}
                preventClicksPropagation={true}
                touchStartPreventDefault={false}
                touchRatio={1.05}
                resistanceRatio={0.75}
                keyboard={{
                  enabled: true,
                  onlyInViewport: true,
                }}
                coverflowEffect={
                  reducedMotion
                    ? { rotate: 0, stretch: -16, depth: 0, modifier: 1, slideShadows: false }
                    : isTouch
                      ? { rotate: 6, stretch: -10, depth: 65, modifier: 1, slideShadows: false }
                      : { rotate: 10, stretch: -16, depth: 120, modifier: 1, slideShadows: false }
                }
                mousewheel={{
                  forceToAxis: true,
                  sensitivity: 0.7,
                  releaseOnEdges: true,
                  thresholdDelta: 25,
                  thresholdTime: 220,
                }}
                modules={[EffectCoverflow, Autoplay, Navigation, Mousewheel, Keyboard]}
                autoplay={
                  reducedMotion || books.length <= 1
                    ? false
                    : {
                        delay: 4400,
                        disableOnInteraction: false,
                        pauseOnMouseEnter: true,
                      }
                }
                onSwiper={(swiper) => {
                  swiperRef.current = swiper;
                }}
                onSlideChange={(swiper) => {
                  setActiveIndex(swiper.realIndex);
                }}
                onAutoplayTimeLeft={(_, __, percentage) => {
                  if (progressCircleRef.current && !reducedMotion) {
                    const clamped = Math.min(Math.max(percentage, 0), 1);
                    progressCircleRef.current.style.strokeDashoffset = String(
                      CAROUSEL_RING_CIRCUMFERENCE * clamped
                    );
                  }
                }}
                onAutoplayStop={() => setIsAutoPlay(false)}
                onAutoplayStart={() => setIsAutoPlay(true)}
                className="w-full !overflow-visible"
                loop={books.length > 2}
              >
                {books.map((book, idx) => {
                  const total = books.length;
                  const current = activeIndex % total;
                  const rawDiff = Math.abs(idx - current);
                  const dist = Math.min(rawDiff, total - rawDiff);
                  const isActive = dist === 0;
                  const isNeighbor = dist === 1;

                  return (
                    <SwiperSlide
                      key={`${book.id}-${idx}`}
                      className="!w-[205px] sm:!w-[235px] md:!w-[260px] lg:!w-[285px]"
                    >
                      <div
                        className={`w-full transition-[transform,opacity] duration-500 ease-out ${
                          isActive
                            ? "opacity-100 scale-100"
                            : isNeighbor
                              ? "opacity-80 sm:opacity-90 scale-[0.88] sm:scale-[0.87]"
                              : "opacity-60 sm:opacity-72 scale-[0.80]"
                        }`}
                      >
                        <BookCard
                          book={book}
                          isActive={isActive}
                          onSelectSlide={() => goToSlide(idx)}
                        />
                      </div>
                    </SwiperSlide>
                  );
                })}
              </Swiper>
            </div>

            {/* Integrated Active Book Editorial Exhibition Placard */}
            <div className="w-full max-w-xl mx-auto mt-2 md:mt-5 px-2 z-20">
              <AnimatePresence mode="wait">
                {activeBook && (
                  <motion.div
                    key={activeBook.id}
                    initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
                    transition={{ duration: reducedMotion ? 0.12 : 0.35, ease: MOTION_EASE.luxury }}
                    className="group/detail bg-[#f9f8f4]/90 backdrop-blur-sm border border-near-black/10 rounded-2xl shadow-[0_14px_36px_rgba(17,17,17,0.06)] px-5 py-4 sm:px-7 sm:py-5"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2.5 mb-1.5">
                          <span className="font-sans text-[9px] uppercase tracking-[0.2em] text-near-black/65 bg-near-black/5 px-2 py-0.5 rounded-sm">
                            {activeBook.genre || "Fiction"}
                          </span>
                          <span
                            className="font-sans text-[10px] tracking-widest text-near-black"
                            aria-label={`Rated ${activeBook.rating} out of 5`}
                          >
                            ★ {activeBook.rating}
                          </span>
                          <span className="font-serif text-sm text-near-black/80">
                            ${activeBook.price ?? 24}
                          </span>
                        </div>

                        <Link
                          href={`/books/${activeBook.id}`}
                          data-cursor="READ"
                          className="inline-block max-w-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-near-black rounded-sm"
                        >
                          <h3 className="lumora-link-underline font-serif font-medium text-xl sm:text-2xl leading-snug text-near-black line-clamp-1">
                            {activeBook.title}
                          </h3>
                        </Link>
                        <p className="font-sans text-[10px] tracking-[0.16em] uppercase text-near-black/60 mt-0.5 truncate">
                          {activeBook.author}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => toggleSaveBook(activeBook)}
                        aria-label={
                          isSaved(activeBook.id)
                            ? `Remove ${activeBook.title} from saved`
                            : `Save ${activeBook.title}`
                        }
                        className="p-2 rounded-full text-near-black/45 hover:text-near-black hover:bg-near-black/5 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-near-black"
                      >
                        <Bookmark
                          size={18}
                          className={
                            isSaved(activeBook.id) ? "fill-near-black text-near-black" : ""
                          }
                        />
                      </button>
                    </div>

                    <p className="font-sans text-xs leading-[1.6] text-near-black/75 line-clamp-2 mt-2.5">
                      {activeBook.description ||
                        "A captivating story that will keep you on the edge of your seat from beginning to end."}
                    </p>

                    <div className="flex items-center justify-between gap-3 border-t border-near-black/10 pt-3.5 mt-3.5">
                      <Link
                        href={`/books/${activeBook.id}`}
                        data-cursor="READ"
                        className="group/link inline-flex items-center gap-2 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-near-black rounded-sm"
                      >
                        <span className="lumora-link-underline font-sans text-xs font-semibold tracking-[0.04em] text-near-black">
                          Explore Book
                        </span>
                        <ArrowRight
                          size={14}
                          className="text-near-black/55 group-hover/link:text-near-black group-hover/link:translate-x-1.5 transition-all duration-300"
                        />
                      </Link>

                      <button
                        type="button"
                        onClick={() => addToCart(activeBook, 1)}
                        aria-label={`Add ${activeBook.title} to cart`}
                        className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-near-black text-ivory font-sans text-[10px] uppercase tracking-[0.18em] font-medium hover:bg-black transition-all duration-300 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-near-black"
                      >
                        <ShoppingBag size={12} />
                        <span>Add to cart</span>
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </>
        ) : (
          <p className="font-serif text-xl text-near-black/65 py-12">
            No featured editions available right now.
          </p>
        )}
      </div>

      {/* Bottom Controls */}
      <div className="lumora-container relative flex flex-col md:flex-row justify-between items-center z-20 gap-5 md:gap-8">
        {/* Drag to explore */}
        <div className="hidden sm:flex items-center gap-4">
          <div className="w-11 h-11 rounded-full bg-white/90 shadow-sm flex items-center justify-center border border-near-black/10">
            <MousePointer2 size={17} className="text-near-black/70" />
          </div>
          <span className="font-sans text-[10px] tracking-[0.2em] uppercase text-near-black/55 flex items-center gap-2">
            Drag to explore <ArrowRight size={12} />
          </span>
        </div>

        {/* Pagination & Desktop-Only Magnetic Arrows */}
        <div className="w-full md:w-auto flex items-center justify-center md:justify-end gap-4 md:gap-8">
          <div className="sr-only" aria-live="polite">
            {activeBook
              ? `Featured book ${(activeIndex % books.length) + 1} of ${books.length}: ${activeBook.title} by ${activeBook.author}`
              : ""}
          </div>

          <div
            className="flex items-center justify-center gap-1.5 sm:gap-2 flex-wrap"
            role="tablist"
            aria-label="Featured stories pagination"
          >
            {books
              .map((book, idx) => ({ book, idx }))
              .filter(({ idx }) => {
                if (books.length <= 10) return true;
                const current = activeIndex % books.length;
                return Math.abs(idx - current) <= 4;
              })
              .map(({ book, idx }) => {
                const isCurrent = idx === activeIndex % books.length;
                return (
                  <button
                    key={book.id}
                    type="button"
                    role="tab"
                    aria-selected={isCurrent}
                    aria-label={`Show ${book.title}`}
                    onClick={() => goToSlide(idx)}
                    className="py-3 px-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-near-black rounded-sm"
                  >
                    <span
                      className={`block h-[2.5px] rounded-full transition-all duration-300 ${
                        isCurrent
                          ? "w-7 bg-near-black"
                          : "w-3.5 sm:w-4 bg-near-black/25 hover:bg-near-black/50"
                      }`}
                    />
                  </button>
                );
              })}
          </div>

          <div className="hidden md:flex items-center gap-2.5">
            <MagneticNavButton
              onClick={handlePrev}
              ariaLabel="Previous story"
              enableMagnetic={enableMagnetic}
              className="w-11 h-11 rounded-full border border-near-black/15 bg-white flex items-center justify-center hover:bg-near-black hover:text-white transition-colors duration-300 shadow-sm group focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-near-black"
            >
              <ArrowLeft size={16} className="text-near-black/60 group-hover:text-white group-hover:-translate-x-0.5 transition-all duration-300" />
            </MagneticNavButton>
            <MagneticNavButton
              onClick={handleNext}
              ariaLabel="Next story"
              enableMagnetic={enableMagnetic}
              className="w-11 h-11 rounded-full bg-near-black flex items-center justify-center hover:bg-black transition-colors duration-300 shadow-md group focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-near-black"
            >
              <ArrowRight size={16} className="text-white group-hover:translate-x-0.5 transition-transform duration-300" />
            </MagneticNavButton>
          </div>
        </div>
      </div>
    </section>
  );
}
