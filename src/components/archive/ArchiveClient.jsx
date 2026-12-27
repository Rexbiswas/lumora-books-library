"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  Bookmark,
  LayoutGrid,
  List,
  Search,
  ShoppingBag,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { useLumora } from "@/context/LumoraContext";
import PageHeader from "@/components/shared/PageHeader";
import SiteFooter from "@/components/shared/SiteFooter";
import {
  EmptyState,
  ErrorState,
  LoadingGridSkeleton,
} from "@/components/shared/StateViews";
import LuxuryBookCard from "@/components/shared/LuxuryBookCard";
import BookCoverMedia from "@/components/shared/BookCoverMedia";
import BookDetailDrawer from "@/components/BookDetailDrawer";

const SORT_OPTIONS = [
  { value: "newest", label: "Recently Added" },
  { value: "year", label: "Publication Year" },
  { value: "title", label: "Title A–Z" },
  { value: "price_asc", label: "Price: Low to High" },
  { value: "price_desc", label: "Price: High to Low" },
];

export default function ArchiveClient() {
  const { isSaved, toggleSaveBook, addToCart } = useLumora();
  const requestIdRef = useRef(0);

  const [books, setBooks] = useState([]);
  const [genres, setGenres] = useState([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [reloadNonce, setReloadNonce] = useState(0);

  const [viewMode, setViewMode] = useState("grid");
  const [showFilters, setShowFilters] = useState(false);
  const [drawerBook, setDrawerBook] = useState(null);

  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [genre, setGenre] = useState("");
  const [author, setAuthor] = useState("");
  const [publisher, setPublisher] = useState("");
  const [year, setYear] = useState("");
  const [language, setLanguage] = useState("");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [sort, setSort] = useState("newest");
  const [page, setPage] = useState(1);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1);
    }, 280);
    return () => clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    let active = true;
    fetch("/api/books/genres")
      .then((r) => r.json())
      .then((payload) => {
        if (active && payload?.success && Array.isArray(payload.data?.genres)) {
          setGenres(payload.data.genres);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const loadArchive = useCallback(
    async (signal, reqId) => {
      setLoading(true);
      setError(null);

      try {
        const params = new URLSearchParams({
          page: String(page),
          limit: "12",
          sort,
        });
        if (debouncedSearch.trim()) params.set("search", debouncedSearch.trim());
        if (genre) params.set("genre", genre);
        if (author.trim()) params.set("author", author.trim());
        if (publisher.trim()) params.set("publisher", publisher.trim());
        if (year.trim()) params.set("year", year.trim());
        if (language.trim()) params.set("language", language.trim());
        if (minPrice !== "") params.set("minPrice", minPrice);
        if (maxPrice !== "") params.set("maxPrice", maxPrice);

        const res = await fetch(`/api/books?${params.toString()}`, { signal });
        const payload = await res.json().catch(() => null);

        if (signal.aborted || requestIdRef.current !== reqId) return;

        if (!res.ok || !payload?.success) {
          setError("Unable to load the book archive right now.");
          setLoading(false);
          return;
        }

        setBooks(Array.isArray(payload.data?.items) ? payload.data.items : []);
        setTotal(payload.data?.total || 0);
        setTotalPages(Math.max(1, payload.data?.totalPages || 1));
        setLoading(false);
      } catch (err) {
        if (err?.name === "AbortError" || signal.aborted) return;
        if (requestIdRef.current !== reqId) return;
        setError("Unable to load the book archive right now.");
        setLoading(false);
      }
    },
    [
      page,
      sort,
      debouncedSearch,
      genre,
      author,
      publisher,
      year,
      language,
      minPrice,
      maxPrice,
    ]
  );

  useEffect(() => {
    const controller = new AbortController();
    const reqId = ++requestIdRef.current;
    loadArchive(controller.signal, reqId);
    return () => controller.abort();
  }, [loadArchive, reloadNonce]);

  const resetAllFilters = () => {
    setSearch("");
    setDebouncedSearch("");
    setGenre("");
    setAuthor("");
    setPublisher("");
    setYear("");
    setLanguage("");
    setMinPrice("");
    setMaxPrice("");
    setSort("newest");
    setPage(1);
  };

  const hasActiveFilters = Boolean(
    debouncedSearch ||
      genre ||
      author ||
      publisher ||
      year ||
      language ||
      minPrice !== "" ||
      maxPrice !== ""
  );

  return (
    <div className="min-h-screen w-full flex flex-col bg-ivory text-near-black">
      <PageHeader
        eyebrow="Digital Catalog"
        title="The Book Archive"
        description="Explore Lumora's curated collection by title, author, publisher, genre, publication year, language, and edition pricing."
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Book Archive" }]}
        actions={
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setViewMode("grid")}
              aria-label="Grid view"
              aria-pressed={viewMode === "grid"}
              className={`p-2.5 rounded-full border transition-colors ${
                viewMode === "grid"
                  ? "bg-near-black text-ivory border-near-black"
                  : "border-near-black/15 text-near-black/70 hover:text-near-black"
              }`}
            >
              <LayoutGrid size={16} />
            </button>
            <button
              type="button"
              onClick={() => setViewMode("list")}
              aria-label="List view"
              aria-pressed={viewMode === "list"}
              className={`p-2.5 rounded-full border transition-colors ${
                viewMode === "list"
                  ? "bg-near-black text-ivory border-near-black"
                  : "border-near-black/15 text-near-black/70 hover:text-near-black"
              }`}
            >
              <List size={16} />
            </button>
          </div>
        }
      />

      <main className="flex-1 w-full px-6 md:px-12 py-10 md:py-14">
        <div className="lumora-container">
          {/* Search, Sort & Filter Toolbar */}
          <div className="flex flex-col lg:flex-row gap-4 justify-between items-stretch lg:items-center pb-6 border-b border-near-black/10">
            <div className="relative flex-1 max-w-xl">
              <Search
                size={16}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-near-black/45 pointer-events-none"
              />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by title, author, or publisher..."
                aria-label="Search books by title, author, or publisher"
                className="w-full pl-11 pr-4 py-3 rounded-full bg-white border border-near-black/15 font-sans text-sm text-near-black placeholder:text-near-black/40 focus:outline-none focus:border-near-black"
              />
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => setShowFilters((s) => !s)}
                aria-expanded={showFilters}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full border border-near-black/15 bg-white font-sans text-xs uppercase tracking-[0.16em] text-near-black hover:border-near-black transition-colors"
              >
                <SlidersHorizontal size={14} />
                <span>Filters</span>
              </button>

              <label className="inline-flex items-center gap-2 text-xs font-sans text-near-black/70">
                <span className="uppercase tracking-[0.16em] text-[10px]">Sort</span>
                <select
                  value={sort}
                  onChange={(e) => {
                    setSort(e.target.value);
                    setPage(1);
                  }}
                  aria-label="Sort books"
                  className="px-3.5 py-2.5 rounded-full border border-near-black/15 bg-white font-sans text-xs text-near-black focus:outline-none focus:border-near-black"
                >
                  {SORT_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </label>

              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={resetAllFilters}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-sans text-near-black/70 hover:text-near-black hover:bg-near-black/5 transition-colors"
                >
                  <X size={13} />
                  <span>Reset</span>
                </button>
              )}
            </div>
          </div>

          {/* Expandable Advanced Filters */}
          {showFilters && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 py-6 border-b border-near-black/10 bg-[#f6f4ed] px-5 rounded-xl mt-4">
              <div>
                <label className="block font-sans text-[10px] uppercase tracking-[0.18em] text-near-black/60 mb-1.5">
                  Genre
                </label>
                <select
                  value={genre}
                  onChange={(e) => {
                    setGenre(e.target.value);
                    setPage(1);
                  }}
                  className="w-full px-3 py-2 rounded-lg border border-near-black/15 bg-white font-sans text-xs"
                >
                  <option value="">All Genres</option>
                  {genres.map((g) => (
                    <option key={g} value={g}>
                      {g}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-sans text-[10px] uppercase tracking-[0.18em] text-near-black/60 mb-1.5">
                  Author
                </label>
                <input
                  type="text"
                  value={author}
                  onChange={(e) => {
                    setAuthor(e.target.value);
                    setPage(1);
                  }}
                  placeholder="e.g. Frank Herbert"
                  className="w-full px-3 py-2 rounded-lg border border-near-black/15 bg-white font-sans text-xs"
                />
              </div>

              <div>
                <label className="block font-sans text-[10px] uppercase tracking-[0.18em] text-near-black/60 mb-1.5">
                  Publisher
                </label>
                <input
                  type="text"
                  value={publisher}
                  onChange={(e) => {
                    setPublisher(e.target.value);
                    setPage(1);
                  }}
                  placeholder="Filter by publisher"
                  className="w-full px-3 py-2 rounded-lg border border-near-black/15 bg-white font-sans text-xs"
                />
              </div>

              <div>
                <label className="block font-sans text-[10px] uppercase tracking-[0.18em] text-near-black/60 mb-1.5">
                  Publication Year
                </label>
                <input
                  type="text"
                  value={year}
                  onChange={(e) => {
                    setYear(e.target.value);
                    setPage(1);
                  }}
                  placeholder="e.g. 2024"
                  className="w-full px-3 py-2 rounded-lg border border-near-black/15 bg-white font-sans text-xs"
                />
              </div>

              <div>
                <label className="block font-sans text-[10px] uppercase tracking-[0.18em] text-near-black/60 mb-1.5">
                  Language
                </label>
                <input
                  type="text"
                  value={language}
                  onChange={(e) => {
                    setLanguage(e.target.value);
                    setPage(1);
                  }}
                  placeholder="e.g. English"
                  className="w-full px-3 py-2 rounded-lg border border-near-black/15 bg-white font-sans text-xs"
                />
              </div>

              <div>
                <label className="block font-sans text-[10px] uppercase tracking-[0.18em] text-near-black/60 mb-1.5">
                  Min Price (USD)
                </label>
                <input
                  type="number"
                  min="0"
                  value={minPrice}
                  onChange={(e) => {
                    setMinPrice(e.target.value);
                    setPage(1);
                  }}
                  placeholder="0"
                  className="w-full px-3 py-2 rounded-lg border border-near-black/15 bg-white font-sans text-xs"
                />
              </div>

              <div>
                <label className="block font-sans text-[10px] uppercase tracking-[0.18em] text-near-black/60 mb-1.5">
                  Max Price (USD)
                </label>
                <input
                  type="number"
                  min="0"
                  value={maxPrice}
                  onChange={(e) => {
                    setMaxPrice(e.target.value);
                    setPage(1);
                  }}
                  placeholder="100"
                  className="w-full px-3 py-2 rounded-lg border border-near-black/15 bg-white font-sans text-xs"
                />
              </div>
            </div>
          )}

          {/* Results Count */}
          <div className="flex items-center justify-between py-5 text-xs font-sans text-near-black/60">
            <span>
              {loading
                ? "Searching catalog..."
                : `${total} ${total === 1 ? "edition" : "editions"} found`}
            </span>
            <span>
              Page {page} of {totalPages}
            </span>
          </div>

          {/* Content States */}
          {loading ? (
            <LoadingGridSkeleton count={8} />
          ) : error ? (
            <ErrorState
              title="Archive Unavailable"
              description={error}
              onRetry={() => setReloadNonce((n) => n + 1)}
            />
          ) : books.length === 0 ? (
            <EmptyState
              title="No matching editions"
              description="No books in the catalog matched your current search or filter criteria."
              actionLabel={hasActiveFilters ? "Clear Filters" : undefined}
              onAction={hasActiveFilters ? resetAllFilters : undefined}
            />
          ) : viewMode === "grid" ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
              {books.map((book) => (
                <LuxuryBookCard
                  key={book.id}
                  book={book}
                  variant="archive"
                  onInspect={setDrawerBook}
                />
              ))}
            </div>
          ) : (
            <div className="divide-y divide-near-black/10 border-y border-near-black/10">
              {books.map((book) => {
                const saved = isSaved(book.id);
                return (
                  <article
                    key={book.id}
                    className="py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-5"
                  >
                    <div className="flex items-start gap-5 min-w-0">
                      <button
                        type="button"
                        onClick={() => setDrawerBook(book)}
                        aria-label={`Inspect ${book.title}`}
                        className="w-16 aspect-[2/3] rounded overflow-hidden bg-[#ece8df] flex-shrink-0"
                      >
                        <BookCoverMedia
                          src={book.coverImage}
                          title={book.title}
                          author={book.author}
                        />
                      </button>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2 mb-1">
                          <span className="font-sans text-[9px] uppercase tracking-[0.18em] text-near-black/60 bg-near-black/5 px-2 py-0.5 rounded-sm">
                            {book.genre}
                          </span>
                          <span className="font-sans text-[11px] text-near-black/75">
                            ★ {book.rating}
                          </span>
                          {book.publishedDate && (
                            <span className="font-sans text-[11px] text-near-black/50">
                              · {book.publishedDate}
                            </span>
                          )}
                        </div>
                        <Link href={`/books/${book.id}`}>
                          <h2 className="font-serif text-2xl text-near-black hover:underline truncate">
                            {book.title}
                          </h2>
                        </Link>
                        <p className="font-sans text-xs uppercase tracking-[0.14em] text-near-black/60">
                          {book.author}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 flex-shrink-0">
                      <span className="font-serif text-xl text-near-black mr-2">
                        ${book.price ?? 24}
                      </span>
                      <button
                        type="button"
                        onClick={() => toggleSaveBook(book)}
                        aria-label={`Save ${book.title}`}
                        className="p-2.5 rounded-full border border-near-black/15 hover:bg-near-black/5 transition-colors"
                      >
                        <Bookmark
                          size={15}
                          className={saved ? "fill-near-black text-near-black" : ""}
                        />
                      </button>
                      <button
                        type="button"
                        onClick={() => addToCart(book, 1)}
                        className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-near-black text-ivory font-sans text-[10px] uppercase tracking-[0.18em] hover:bg-black transition-colors"
                      >
                        <ShoppingBag size={13} />
                        <span>Add to cart</span>
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}

          {/* Pagination */}
          {!loading && !error && totalPages > 1 && (
            <div className="flex items-center justify-center gap-3 mt-12">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="px-5 py-2.5 rounded-full border border-near-black/15 font-sans text-xs uppercase tracking-[0.16em] disabled:opacity-35 hover:border-near-black transition-colors"
              >
                Previous
              </button>
              <span className="font-sans text-xs text-near-black/65 px-2">
                {page} / {totalPages}
              </span>
              <button
                type="button"
                disabled={page >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="px-5 py-2.5 rounded-full border border-near-black/15 font-sans text-xs uppercase tracking-[0.16em] disabled:opacity-35 hover:border-near-black transition-colors"
              >
                Next
              </button>
            </div>
          )}
        </div>
      </main>

      <BookDetailDrawer
        book={drawerBook}
        onClose={() => setDrawerBook(null)}
      />
      <SiteFooter />
    </div>
  );
}
