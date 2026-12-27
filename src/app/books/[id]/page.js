"use client";

import { useEffect, useState, use } from "react";
import { motion } from "framer-motion";
import { fetchBookById } from "@/lib/api";
import Link from "next/link";
import { ArrowLeft, Bookmark, ShoppingBag } from "lucide-react";
import { useLumora } from "@/context/LumoraContext";
import BookCoverMedia from "@/components/shared/BookCoverMedia";

export default function BookDetail({ params }) {
  const unwrappedParams = use(params);
  const [book, setBook] = useState(null);
  const { isSaved, toggleSaveBook, addToCart } = useLumora();
  
  useEffect(() => {
    async function load() {
      const data = await fetchBookById(unwrappedParams.id);
      setBook(data);
    }
    load();
  }, [unwrappedParams.id]);

  if (!book) {
    return (
      <div className="h-screen w-full bg-ivory flex items-center justify-center">
        <span className="font-sans text-xs uppercase tracking-widest text-near-black animate-pulse">Loading chapter...</span>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-ivory text-near-black flex flex-col items-center pt-32 pb-24 px-6 md:px-12 relative overflow-hidden">
      <Link 
        href="/"
        className="absolute top-32 left-6 md:left-12 flex items-center gap-2 text-secondary-text hover:text-near-black transition-colors z-20 group focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-near-black rounded-sm"
        data-cursor="BACK"
      >
        <ArrowLeft size={16} className="transform group-hover:-translate-x-1 transition-transform" />
        <span className="lumora-link-underline font-sans text-xs uppercase tracking-[0.2em] font-medium">Library</span>
      </Link>

      <div className="w-full max-w-6xl flex flex-col md:flex-row gap-16 md:gap-24 mt-12 md:mt-24 items-start relative z-10">
        {/* Book Cover */}
        <motion.div 
          className="w-full md:w-1/2 flex justify-center"
          initial={{ opacity: 0, scale: 0.9, y: 50 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
        >
          <div className="relative aspect-[2/3] w-full max-w-md shadow-2xl rounded-r-lg rounded-l-sm overflow-hidden border-l-[8px] border-near-black/20">
            <BookCoverMedia
              src={book.coverImage}
              title={book.title}
              author={book.author}
              lazy={false}
            />
          </div>
        </motion.div>

        {/* Book Details */}
        <div className="w-full md:w-1/2 flex flex-col justify-center">
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, delay: 0.3 }}
          >
            <div className="flex items-center gap-4 mb-6">
              <span className="px-3 py-1 bg-near-black/5 rounded text-[11px] font-medium uppercase tracking-[0.18em]">{book.genre}</span>
              <span className="text-sm font-medium tracking-wider flex items-center gap-1">★ {book.rating}</span>
            </div>
            
            <h1 className="font-serif text-[clamp(2.25rem,4.5vw,4.5rem)] leading-[1.06] tracking-[-0.015em] mb-4">{book.title}</h1>
            <p className="font-sans text-sm md:text-base text-secondary-text uppercase tracking-[0.22em] mb-10">{book.author}</p>
            
            <div className="w-16 h-[1px] bg-near-black/20 mb-10" />
            
            <p className="font-sans text-sm md:text-base leading-[1.7] text-near-black/80 mb-12 max-w-lg">
              {book.description || "No description available for this title."}
            </p>
            
            <div className="flex gap-12 font-sans text-xs uppercase tracking-[0.2em] text-secondary-text mb-12">
              <div>
                <span className="block mb-1 text-near-black/45">Pages</span>
                <span className="text-near-black font-medium">{book.pageCount || "Unknown"}</span>
              </div>
              <div>
                <span className="block mb-1 text-near-black/45">Published</span>
                <span className="text-near-black font-medium">{book.publishedDate || "Unknown"}</span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-4">
              <div className="pr-2">
                <span className="block font-sans text-[10px] uppercase tracking-[0.2em] text-near-black/45">Price</span>
                <span className="font-serif text-2xl md:text-3xl font-medium text-near-black">${book.price || 24}</span>
              </div>

              <button 
                onClick={() => addToCart(book, 1)}
                className="group flex-1 min-w-[180px] max-w-xs py-4 px-6 bg-near-black text-ivory rounded-full font-sans text-xs tracking-[0.2em] uppercase hover:bg-black transition-all hover:scale-[1.02] flex items-center justify-center gap-2 shadow-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-near-black"
              >
                <ShoppingBag size={15} />
                <span>Add to Cart</span>
              </button>

              <button
                onClick={() => toggleSaveBook(book)}
                aria-label={isSaved(book.id) ? `Remove ${book.title} from saved books` : `Save ${book.title} to saved books`}
                className={`p-4 rounded-full border border-near-black/20 transition-all hover:scale-105 flex items-center justify-center focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-near-black ${
                  isSaved(book.id)
                    ? "bg-near-black text-ivory border-near-black"
                    : "bg-white text-near-black hover:bg-near-black/5"
                }`}
                title={isSaved(book.id) ? "Saved to Anthology" : "Save to Anthology"}
              >
                <Bookmark size={16} className={isSaved(book.id) ? "fill-ivory" : ""} />
              </button>
            </div>
          </motion.div>
        </div>
      </div>
      
      {/* Background Decor */}
      <div className="absolute top-[-20%] right-[-10%] w-[80%] h-[80%] rounded-full bg-near-black/[0.02] blur-3xl -z-0 pointer-events-none" />
    </div>
  );
}
