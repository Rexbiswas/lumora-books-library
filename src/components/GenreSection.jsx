"use client";

import { motion } from "framer-motion";

const genres = [
  "Fiction",
  "Fantasy",
  "Mystery",
  "Romance",
  "Science",
  "Biography",
  "Self Growth",
  "Philosophy"
];

export default function GenreSection() {
  return (
    <section className="w-full min-h-screen bg-near-black text-ivory py-32 px-6 md:px-24 flex flex-col items-center justify-center relative overflow-hidden">
      <div className="w-full max-w-7xl">
        <h2 className="font-sans text-xs tracking-widest text-secondary-text uppercase mb-16 text-center">Explore by Mood</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-x-8 gap-y-12 w-full">
          {genres.map((genre, i) => (
            <motion.div 
              key={genre}
              className="group relative cursor-pointer border-b border-ivory/10 pb-6"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1, duration: 0.6 }}
              data-cursor="EXPLORE"
            >
              <h3 className="font-serif text-4xl md:text-5xl transition-transform duration-500 group-hover:translate-x-4">
                {genre}
              </h3>
              
              {/* Decorative minimal element */}
              <div className="absolute right-0 bottom-6 opacity-0 transform translate-x-[-10px] group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-500 text-ivory/50">
                ↗
              </div>
            </motion.div>
          ))}
        </div>
      </div>
      
      {/* Final CTA within the section */}
      <div className="mt-40 text-center flex flex-col items-center justify-center">
        <h2 className="font-serif text-6xl md:text-8xl mb-12">Your next story<br/>is waiting.</h2>
        <motion.button 
          className="px-8 py-4 bg-ivory text-near-black font-sans uppercase text-sm tracking-widest hover:bg-white transition-colors rounded-full"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          Explore the Library
        </motion.button>
      </div>
    </section>
  );
}
