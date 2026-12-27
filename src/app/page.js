"use client";

import { useEffect, useState } from "react";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ensureScrollTrigger, prefersReducedMotion } from "@/lib/animation";
import Hero from "@/components/Hero";
import FeaturedStories from "@/components/FeaturedStories";
import InteractiveBookshelf from "@/components/InteractiveBookshelf";
import GenreSection from "@/components/GenreSection";
import SiteFooter from "@/components/shared/SiteFooter";

export default function Home() {
  const [selectedMood, setSelectedMood] = useState(null);

  const scrollToBookshelf = () => {
    const target = document.getElementById("digital-bookshelf");
    if (!target) return;
    if (window.__lenis) {
      window.__lenis.scrollTo(target, { duration: 1.0 });
    } else {
      target.scrollIntoView({
        behavior: prefersReducedMotion() ? "auto" : "smooth",
      });
    }
  };

  const handleSelectMoodFromSection = (moodSlug) => {
    setSelectedMood(moodSlug);
    scrollToBookshelf();
  };

  useEffect(() => {
    if (prefersReducedMotion()) return;

    ensureScrollTrigger();

    if (window.__lenis) {
      window.__lenis.destroy();
      delete window.__lenis;
    }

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

    window.__lenis = lenis;

    const handleScroll = () => {
      ScrollTrigger.update();
    };
    lenis.on("scroll", handleScroll);

    const update = (time) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(update);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(update);
      lenis.off("scroll", handleScroll);
      lenis.destroy();
      if (window.__lenis === lenis) {
        delete window.__lenis;
      }
    };
  }, []);

  return (
    <main className="w-full flex flex-col items-center overflow-x-hidden">
      <Hero />
      <FeaturedStories />
      <InteractiveBookshelf
        selectedMood={selectedMood}
        onResetMood={() => setSelectedMood(null)}
      />
      <GenreSection
        selectedMood={selectedMood}
        onSelectMood={handleSelectMoodFromSection}
        onExploreLibrary={scrollToBookshelf}
      />
      <SiteFooter />
    </main>
  );
}
