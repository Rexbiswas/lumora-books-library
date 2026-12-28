"use client";

import { createContext, useContext, useState, useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { MotionConfig } from "framer-motion";

const LumoraContext = createContext();

const INITIAL_SAVED = [
  {
    id: "f1",
    title: "The Name of the Wind",
    author: "Patrick Rothfuss",
    genre: "Fantasy",
    rating: 4.8,
    price: 24,
    coverImage: "https://images.unsplash.com/photo-1629196914283-cf2d5f3d4564?q=80&w=600&auto=format&fit=crop",
    description: "Told in Kvothe's own voice, this is the tale of the magically gifted young man who grows to be the most notorious wizard."
  },
  {
    id: "f3",
    title: "The Way of Kings",
    author: "Brandon Sanderson",
    genre: "Fantasy",
    rating: 4.9,
    price: 28,
    coverImage: "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?q=80&w=600&auto=format&fit=crop",
    description: "Roshar is a world of stone and storms. Uncanny tempests of incredible power sweep across the rocky terrain."
  }
];

const INITIAL_CART = [
  {
    id: "f2",
    title: "Mistborn: The Final Empire",
    author: "Brandon Sanderson",
    genre: "Fantasy",
    rating: 4.7,
    price: 22,
    quantity: 1,
    coverImage: "https://images.unsplash.com/photo-1614544048536-0d28caf77f41?q=80&w=600&auto=format&fit=crop",
  }
];

const INITIAL_PROFILE = {
  name: "Eleanor Vance",
  handle: "@eleanor.lumora",
  avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=400&auto=format&fit=crop",
  tier: "Grand Curator",
  membershipId: "LUM-8849-DX",
  bio: "Curator of metaphysical prose, timeless fantasy epics, and tactile binding craft.",
  readingGoal: 24,
  booksRead: 14,
  hoursImmersed: 86,
  savedQuotes: 39,
  favoriteGenre: "Fantasy & High Fiction",
  preferredFormat: "Hardcover First Edition",
  accentAesthetic: "Midnight & Gold Leaf"
};

export function LumoraProvider({ children }) {
  const pathname = usePathname();
  const [savedBooks, setSavedBooks] = useState([]);
  const [cart, setCart] = useState([]);
  const [profile, setProfile] = useState(INITIAL_PROFILE);
  const [activeOverlay, setActiveOverlay] = useState(null); // 'saved' | 'cart' | 'profile' | null
  const [toast, setToast] = useState(null);
  const [isIntroBlocking, setIsIntroBlocking] = useState(() => pathname === "/");
  const [mounted, setMounted] = useState(false);
  const toastTimerRef = useRef(null);

  // Load persistence
  useEffect(() => {
    try {
      const storedSaved = localStorage.getItem("lumora_saved_books");
      const storedCart = localStorage.getItem("lumora_cart");
      const storedProfile = localStorage.getItem("lumora_profile");

      setSavedBooks(storedSaved ? JSON.parse(storedSaved) : INITIAL_SAVED);
      setCart(storedCart ? JSON.parse(storedCart) : INITIAL_CART);
      if (storedProfile) setProfile(JSON.parse(storedProfile));
    } catch (e) {
      setSavedBooks(INITIAL_SAVED);
      setCart(INITIAL_CART);
    }
    setMounted(true);
  }, []);

  // Save persistence
  useEffect(() => {
    if (!mounted) return;
    try {
      localStorage.setItem("lumora_saved_books", JSON.stringify(savedBooks));
    } catch (e) {}
  }, [savedBooks, mounted]);

  useEffect(() => {
    if (!mounted) return;
    try {
      localStorage.setItem("lumora_cart", JSON.stringify(cart));
    } catch (e) {}
  }, [cart, mounted]);

  useEffect(() => {
    if (!mounted) return;
    try {
      localStorage.setItem("lumora_profile", JSON.stringify(profile));
    } catch (e) {}
  }, [profile, mounted]);

  // Lock background scroll when drawer/modal overlay is open
  useEffect(() => {
    if (typeof document === "undefined") return;

    if (activeOverlay) {
      document.documentElement.classList.add("lenis-stopped");
      document.body.style.overflow = "hidden";
      if (window.__lenis) {
        window.__lenis.stop();
      }
    } else {
      document.documentElement.classList.remove("lenis-stopped");
      document.body.style.overflow = "";
      if (window.__lenis) {
        window.__lenis.start();
      }
    }

    return () => {
      document.documentElement.classList.remove("lenis-stopped");
      document.body.style.overflow = "";
      if (window.__lenis) {
        window.__lenis.start();
      }
    };
  }, [activeOverlay]);

  const showToast = (message, subtitle, iconType = "check", options = {}) => {
    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current);
      toastTimerRef.current = null;
    }
    setToast({ id: Date.now(), message, subtitle, iconType, ...options });
    if (!options?.persist) {
      toastTimerRef.current = setTimeout(() => {
        setToast((prev) => (prev?.message === message ? null : prev));
        toastTimerRef.current = null;
      }, options?.duration || 4200);
    }
  };

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) {
        clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const isSaved = (bookId) => savedBooks.some((b) => b.id === bookId);

  const toggleSaveBook = (book) => {
    if (!book) return;
    const exists = isSaved(book.id);
    if (exists) {
      setSavedBooks((prev) => prev.filter((b) => b.id !== book.id));
      showToast("Removed from Anthology", book.title, "bookmark");
    } else {
      const newBook = {
        ...book,
        price: book.price || 24,
        rating: book.rating || 4.8
      };
      setSavedBooks((prev) => [newBook, ...prev]);
      showToast("Saved to Personal Anthology", book.title, "bookmark");
    }
  };

  const addToCart = (book, qty = 1) => {
    if (!book) return;
    setCart((prev) => {
      const existing = prev.find((item) => item.id === book.id);
      if (existing) {
        return prev.map((item) =>
          item.id === book.id
            ? { ...item, quantity: item.quantity + qty }
            : item
        );
      }
      return [
        ...prev,
        {
          id: book.id,
          title: book.title,
          author: book.author,
          genre: book.genre || "Fiction",
          coverImage: book.coverImage || "/placeholder-book.jpg",
          price: book.price || 24,
          quantity: qty,
        },
      ];
    });
    setActiveOverlay("cart");
    showToast("Added to Curated Bag", `${book.title} (x${qty})`, "cart");
  };

  const removeFromCart = (bookId) => {
    setCart((prev) => prev.filter((item) => item.id !== bookId));
    showToast("Removed from Bag", undefined, "trash");
  };

  const updateCartQty = (bookId, delta) => {
    setCart((prev) =>
      prev
        .map((item) => {
          if (item.id === bookId) {
            const newQty = item.quantity + delta;
            return newQty > 0 ? { ...item, quantity: newQty } : null;
          }
          return item;
        })
        .filter(Boolean)
    );
  };

  const clearCart = () => {
    setCart([]);
  };

  const moveAllSavedToCart = () => {
    savedBooks.forEach((book) => addToCart(book, 1));
    showToast("All Saved Masterpieces Moved to Bag", `${savedBooks.length} titles`, "cart");
  };

  const updateProfile = (updates) => {
    setProfile((prev) => ({ ...prev, ...updates }));
    showToast("Curator Dossier Updated", "Preferences persisted", "user");
  };

  const cartTotal = cart.reduce(
    (sum, item) => sum + (item.price || 24) * item.quantity,
    0
  );

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const savedCount = savedBooks.length;

  return (
    <LumoraContext.Provider
      value={{
        savedBooks,
        isSaved,
        toggleSaveBook,
        moveAllSavedToCart,
        cart,
        cartCount,
        cartTotal,
        addToCart,
        removeFromCart,
        updateCartQty,
        clearCart,
        profile,
        updateProfile,
        activeOverlay,
        setActiveOverlay,
        openOverlay: setActiveOverlay,
        closeOverlay: () => setActiveOverlay(null),
        toast,
        setToast,
        showToast,
        isIntroBlocking,
        setIsIntroBlocking,
      }}
    >
      <MotionConfig reducedMotion="user">{children}</MotionConfig>
    </LumoraContext.Provider>
  );
}

export function useLumora() {
  const context = useContext(LumoraContext);
  if (!context) {
    throw new Error("useLumora must be used within a LumoraProvider");
  }
  return context;
}
