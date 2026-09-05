"use client";

import { useEffect, useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { fetchBooks } from "@/lib/api";
import Link from "next/link";
import { Play, ArrowRight, ArrowLeft, Bookmark, ShoppingBag, MousePointer2 } from "lucide-react";
import { useLumora } from "@/context/LumoraContext";
import { Swiper, SwiperSlide } from 'swiper/react';
import { EffectCoverflow, Autoplay, Navigation } from 'swiper/modules';

import 'swiper/css';
import 'swiper/css/effect-coverflow';

export default function FeaturedStories() {
  const [books, setBooks] = useState([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isAutoPlay, setIsAutoPlay] = useState(true);
  const swiperRef = useRef(null);
  const { isSaved, toggleSaveBook } = useLumora();

  useEffect(() => {
    async function loadBooks() {
      const data = await fetchBooks("subject:fiction+best+seller", 8);
      setBooks(data);
      if (data.length > 0) setActiveIndex(0); 
    }
    loadBooks();
  }, []);

  const handleNext = () => {
    swiperRef.current?.slideNext();
  };

  const handlePrev = () => {
    swiperRef.current?.slidePrev();
  };

  const toggleAutoPlay = () => {
    if (isAutoPlay) {
      swiperRef.current?.autoplay.stop();
    } else {
      swiperRef.current?.autoplay.start();
    }
    setIsAutoPlay(!isAutoPlay);
  };

  return (
    <section className="relative w-full min-h-screen bg-[#f3efe6] flex flex-col justify-between py-12 px-6 md:px-12 overflow-hidden selection:bg-near-black selection:text-ivory">
      
      {/* Top Header */}
      <header className="w-full flex flex-col md:flex-row justify-between items-start md:items-end gap-6 z-20">
        <div className="flex flex-col md:flex-row items-start md:items-center gap-6 md:gap-12">
          <div>
            <span className="font-sans text-[10px] tracking-widest text-near-black/60 uppercase font-medium">Curated For You</span>
            <h2 className="font-serif text-5xl md:text-6xl text-near-black leading-[1.1] tracking-tight mt-1">
              Featured<br/>Stories
            </h2>
          </div>
          <p className="max-w-[200px] text-xs font-sans text-near-black/70 leading-relaxed border-l border-near-black/20 pl-4">
            Handpicked books that inspire, challenge and stay with you forever.
          </p>
        </div>
        
        <div className="flex items-center gap-3">
          <span className="font-sans text-[10px] tracking-widest text-near-black/50 uppercase font-medium">Auto Play</span>
          <button 
            onClick={toggleAutoPlay}
            className="w-10 h-10 rounded-full border border-near-black/20 flex items-center justify-center hover:bg-near-black hover:text-white transition-colors"
          >
            {isAutoPlay ? <span className="w-2 h-2 bg-current rounded-sm"></span> : <Play size={14} className="ml-1 fill-current" />}
          </button>
        </div>
      </header>

      {/* Swiper Carousel Area */}
      <div className="relative flex-1 w-full flex items-center justify-center mt-12 mb-20 z-10 perspective-1000">
        {books.length > 0 && (
          <div className="w-full max-w-[800px] flex items-center justify-center relative">
            <Swiper
              grabCursor={true}
              effect={'coverflow'}
              centeredSlides={true}
              slidesPerView={'auto'}
              coverflowEffect={{
                rotate: 30,
                stretch: 0,
                depth: 100,
                modifier: 1,
                slideShadows: false,
              }}
              modules={[EffectCoverflow, Autoplay, Navigation]}
              autoplay={{
                delay: 4000,
                disableOnInteraction: false,
              }}
              onSwiper={(swiper) => {
                swiperRef.current = swiper;
              }}
              onSlideChange={(swiper) => {
                setActiveIndex(swiper.activeIndex);
              }}
              onAutoplayStop={() => setIsAutoPlay(false)}
              onAutoplayStart={() => setIsAutoPlay(true)}
              className="w-[240px] md:w-[320px] aspect-[2/3] !overflow-visible"
              loop={true}
            >
              {books.map((book, idx) => {
                // Determine if this exact slide instance is currently active
                const isActive = idx === activeIndex;

                return (
                  <SwiperSlide key={`${book.id}-${idx}`}>
                    <div className="relative w-full h-full rounded-sm overflow-hidden shadow-2xl bg-white group">
                      {/* Hardcover Spine Highlight */}
                      <div className="absolute inset-y-0 left-0 w-3 bg-gradient-to-r from-black/40 via-white/10 to-transparent z-20 pointer-events-none" />
                      
                      <img 
                        src={book.coverImage} 
                        alt={book.title}
                        className="w-full h-full object-cover"
                        crossOrigin="anonymous"
                      />

                      {/* Active Overlay (Play button inside cover) */}
                      <AnimatePresence>
                        {isActive && (
                          <motion.div 
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="absolute inset-0 bg-black/30 z-30 flex flex-col justify-end items-center pb-8"
                          >
                            <div className="w-12 h-12 rounded-full border border-white/50 backdrop-blur-sm bg-white/10 flex items-center justify-center hover:bg-white hover:text-black hover:scale-110 transition-all text-white cursor-pointer shadow-lg">
                              <Play size={18} className="ml-1 fill-current" />
                            </div>
                            
                            <div className="mt-4 text-center px-4">
                              <span className="font-sans text-[8px] uppercase tracking-[0.2em] text-white/80">{book.author}</span>
                              <p className="font-serif text-[10px] text-white/60 mt-1 line-clamp-2">Only she knows what happened.</p>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>

                    {/* Floating Info Card */}
                    <AnimatePresence>
                      {isActive && (
                        <motion.div
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: 10 }}
                          transition={{ delay: 0.1 }}
                          className="absolute -bottom-16 md:-bottom-12 left-1/2 -translate-x-1/2 w-[280px] md:w-[340px] bg-[#f9f8f4] shadow-2xl rounded-xl p-5 z-40"
                        >
                          <div className="flex justify-between items-start mb-2">
                            <div>
                              <h3 className="font-serif font-medium text-lg leading-tight text-near-black line-clamp-1">{book.title}</h3>
                              <p className="font-sans text-[10px] tracking-wide text-near-black/60 mt-0.5">{book.author}</p>
                            </div>
                            <button 
                              onClick={(e) => { e.stopPropagation(); toggleSaveBook(book); }}
                              className="text-near-black/40 hover:text-near-black transition-colors"
                            >
                              <Bookmark size={18} className={isSaved(book.id) ? "fill-near-black text-near-black" : ""} />
                            </button>
                          </div>

                          <div className="flex items-center gap-3 mb-3">
                            <div className="flex text-near-black text-[10px] tracking-widest gap-[1px]">
                              {"★".repeat(Math.round(book.rating))}
                              <span className="text-near-black/20">{"★".repeat(5 - Math.round(book.rating))}</span>
                            </div>
                            <span className="font-sans text-[9px] uppercase tracking-widest text-near-black/40 bg-near-black/5 px-2 py-0.5 rounded-sm">{book.genre}</span>
                          </div>

                          <p className="font-sans text-[11px] leading-relaxed text-near-black/70 line-clamp-2 mb-4">
                            {book.description || "A captivating story that will keep you on the edge of your seat from beginning to end."}
                          </p>

                          <Link href={`/books/${book.id}`} className="group flex items-center justify-between border-t border-near-black/10 pt-3">
                            <span className="font-sans text-xs font-semibold text-near-black">Explore Book</span>
                            <ArrowRight size={14} className="text-near-black/50 group-hover:text-near-black group-hover:translate-x-1 transition-all" />
                          </Link>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </SwiperSlide>
                );
              })}
            </Swiper>
          </div>
        )}
      </div>

      {/* Bottom Controls */}
      <div className="w-full flex flex-col md:flex-row justify-between items-center z-20 gap-8 mt-24 md:mt-0">
        
        {/* Drag to explore */}
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-full bg-white shadow-sm flex items-center justify-center border border-near-black/5">
            <MousePointer2 size={18} className="text-near-black/70" />
          </div>
          <span className="font-sans text-[10px] tracking-[0.2em] uppercase text-near-black/50 flex items-center gap-2">
            Drag to explore <ArrowRight size={12} />
          </span>
        </div>

        {/* Pagination & Arrows */}
        <div className="flex items-center gap-8">
          <div className="flex items-center gap-2">
            {books.map((_, idx) => (
              <div 
                key={idx}
                className={`h-[2px] transition-all duration-300 ${idx === (activeIndex % books.length) ? "w-6 bg-near-black" : "w-4 bg-near-black/20"}`}
              />
            ))}
          </div>
          
          <div className="flex items-center gap-2">
            <button 
              onClick={handlePrev}
              className="w-10 h-10 rounded-full border border-near-black/10 bg-white flex items-center justify-center hover:bg-near-black hover:text-white transition-all shadow-sm group"
            >
              <ArrowLeft size={16} className="text-near-black/50 group-hover:text-white" />
            </button>
            <button 
              onClick={handleNext}
              className="w-10 h-10 rounded-full bg-near-black flex items-center justify-center hover:bg-near-black/80 transition-all shadow-md group"
            >
              <ArrowRight size={16} className="text-white" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
