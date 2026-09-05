"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import Hero from "@/components/Hero";
import FeaturedStories from "@/components/FeaturedStories";
import InteractiveBookshelf from "@/components/InteractiveBookshelf";
import GenreSection from "@/components/GenreSection";

export default function Home() {
  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      direction: "vertical",
      gestureDirection: "vertical",
      smooth: true,
      mouseMultiplier: 1,
      smoothTouch: false,
      touchMultiplier: 2,
    });

    function raf(time) {
      lenis.raf(time);
      requestAnimationFrame(raf);
    }

    requestAnimationFrame(raf);

    return () => {
      lenis.destroy();
    };
  }, []);

  return (
    <main className="w-full flex flex-col items-center overflow-x-hidden">
      <Hero />
      <FeaturedStories />
      <InteractiveBookshelf />
      <GenreSection />
    </main>
  );
}
