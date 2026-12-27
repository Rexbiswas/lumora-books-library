"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { BookOpen, CheckCircle2, LogOut, Quote, Target } from "lucide-react";
import PageHeader from "@/components/shared/PageHeader";
import SiteFooter from "@/components/shared/SiteFooter";
import {
  EmptyState,
  ErrorState,
  LoadingGridSkeleton,
} from "@/components/shared/StateViews";

const STATUS_TABS = [
  { value: "", label: "All Entries" },
  { value: "currently_reading", label: "Currently Reading" },
  { value: "completed", label: "Completed" },
  { value: "want_to_read", label: "Want to Read" },
  { value: "on_hold", label: "On Hold" },
];

export default function JournalClient() {
  const router = useRouter();
  const [authLoading, setAuthLoading] = useState(true);
  const [user, setUser] = useState(null);

  const [authMode, setAuthMode] = useState("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState(null);
  const [authSubmitting, setAuthSubmitting] = useState(false);

  const [entries, setEntries] = useState([]);
  const [entriesLoading, setEntriesLoading] = useState(false);
  const [entriesError, setEntriesError] = useState(null);
  const [statusFilter, setStatusFilter] = useState("");
  const [goalInput, setGoalInput] = useState(12);
  const [savingId, setSavingId] = useState(null);
  const [feedback, setFeedback] = useState(null);

  const loadSessionAndLibrary = useCallback(async () => {
    setAuthLoading(true);
    setEntriesError(null);
    try {
      const meRes = await fetch("/api/auth/me");
      if (!meRes.ok) {
        setUser(null);
        setEntries([]);
        setAuthLoading(false);
        return;
      }
      const meData = await meRes.json();
      const currentUser = meData?.data?.user || null;
      setUser(currentUser);
      setGoalInput(currentUser?.readingGoal || 12);
      setAuthLoading(false);

      if (currentUser) {
        setEntriesLoading(true);
        const libRes = await fetch("/api/library?limit=50");
        const libData = await libRes.json().catch(() => null);
        if (libRes.ok && libData?.success) {
          setEntries(libData.data?.items || []);
        } else {
          setEntriesError("Unable to load your personal reading entries.");
        }
        setEntriesLoading(false);
      }
    } catch {
      setUser(null);
      setAuthLoading(false);
      setEntriesLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const meRes = await fetch("/api/auth/me");
        if (!active) return;
        if (!meRes.ok) {
          setUser(null);
          setEntries([]);
          setAuthLoading(false);
          return;
        }
        const meData = await meRes.json();
        if (!active) return;
        const currentUser = meData?.data?.user || null;
        setUser(currentUser);
        setGoalInput(currentUser?.readingGoal || 12);
        setAuthLoading(false);

        if (currentUser) {
          setEntriesLoading(true);
          const libRes = await fetch("/api/library?limit=50");
          const libData = await libRes.json().catch(() => null);
          if (!active) return;
          if (libRes.ok && libData?.success) {
            setEntries(libData.data?.items || []);
          } else {
            setEntriesError("Unable to load your personal reading entries.");
          }
          setEntriesLoading(false);
        }
      } catch {
        if (!active) return;
        setUser(null);
        setAuthLoading(false);
        setEntriesLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    setAuthError(null);
    setAuthSubmitting(true);
    try {
      const endpoint =
        authMode === "register" ? "/api/auth/register" : "/api/auth/login";
      const body =
        authMode === "register"
          ? { name, email, password }
          : { email, password };

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(body),
      });
      const payload = await res.json().catch(() => null);
      if (!res.ok || !payload?.success) {
        setAuthError(payload?.error?.message || "Authentication failed.");
        setAuthSubmitting(false);
        return;
      }
      setAuthSubmitting(false);
      await loadSessionAndLibrary();
    } catch {
      setAuthError("Network error while signing in.");
      setAuthSubmitting(false);
    }
  };

  const handleSignOut = async () => {
    await fetch("/api/auth/logout", { method: "POST" }).catch(() => {});
    setUser(null);
    setEntries([]);
  };

  const updateEntry = async (entryId, patch) => {
    setSavingId(entryId);
    setFeedback(null);
    try {
      const res = await fetch(`/api/library/${entryId}`, {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(patch),
      });
      const payload = await res.json().catch(() => null);
      if (res.ok && payload?.success && payload.data?.entry) {
        setEntries((prev) =>
          prev.map((item) =>
            item.id === entryId ? payload.data.entry : item
          )
        );
        setFeedback("Journal entry saved.");
      }
    } finally {
      setSavingId(null);
    }
  };

  const saveReadingGoal = async (e) => {
    e.preventDefault();
    setFeedback(null);
    const res = await fetch("/api/users/me", {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ readingGoal: Number(goalInput) }),
    });
    const payload = await res.json().catch(() => null);
    if (res.ok && payload?.success) {
      setUser(payload.data.user);
      setFeedback("Annual reading goal updated.");
    }
  };

  const completedCount = entries.filter(
    (e) => e.readingStatus === "completed"
  ).length;
  const readingCount = entries.filter(
    (e) => e.readingStatus === "currently_reading"
  ).length;
  const wantCount = entries.filter(
    (e) => e.readingStatus === "want_to_read"
  ).length;
  const avgProgress =
    entries.length > 0
      ? Math.round(
          entries.reduce((sum, e) => sum + (e.progressPercent || 0), 0) /
            entries.length
        )
      : 0;
  const goalTarget = Math.max(1, user?.readingGoal || 12);
  const goalPct = Math.min(100, Math.round((completedCount / goalTarget) * 100));

  const visibleEntries = statusFilter
    ? entries.filter((e) => e.readingStatus === statusFilter)
    : entries;

  return (
    <div className="min-h-screen w-full flex flex-col bg-ivory text-near-black">
      <PageHeader
        eyebrow="Personal Dashboard"
        title="Reading Journal"
        description="Track your reading status, progress, personal notes, favorite passages, and annual reading goals."
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Reading Journal" }]}
        actions={
          user ? (
            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-near-black/15 font-sans text-xs uppercase tracking-[0.16em] hover:bg-near-black hover:text-ivory transition-colors"
            >
              <LogOut size={14} />
              <span>Sign Out</span>
            </button>
          ) : null
        }
      />

      <main className="flex-1 w-full px-6 md:px-12 py-10 md:py-14">
        <div className="lumora-container">
          {authLoading ? (
            <LoadingGridSkeleton count={4} />
          ) : !user ? (
            <div className="max-w-4xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
              <div className="lg:col-span-6 space-y-5">
                <span className="lumora-eyebrow text-near-black/55 block">
                  Member Sanctuary
                </span>
                <h2 className="font-serif text-3xl sm:text-4xl leading-tight text-near-black">
                  Keep a living record of every volume you read.
                </h2>
                <p className="font-sans text-sm leading-relaxed text-near-black/70">
                  Sign in to your Lumora account to organize books by reading status, record page progress, capture personal reflections and quotes, and track your annual reading goal.
                </p>
                <ul className="space-y-3 pt-2 font-sans text-xs text-near-black/75">
                  <li className="flex items-center gap-2.5">
                    <BookOpen size={15} /> Real-time reading status &amp; progress tracking
                  </li>
                  <li className="flex items-center gap-2.5">
                    <Quote size={15} /> Private margin notes &amp; favorite passages
                  </li>
                  <li className="flex items-center gap-2.5">
                    <Target size={15} /> Personalized annual reading target
                  </li>
                </ul>
              </div>

              <form
                onSubmit={handleAuthSubmit}
                className="lg:col-span-6 rounded-2xl border border-near-black/10 bg-[#f9f8f4] p-6 sm:p-8 space-y-4 shadow-[0_18px_45px_rgba(17,17,17,0.06)]"
              >
                <div className="flex gap-4 border-b border-near-black/10 pb-3">
                  <button
                    type="button"
                    onClick={() => {
                      setAuthMode("login");
                      setAuthError(null);
                    }}
                    className={`font-sans text-xs uppercase tracking-[0.18em] pb-1 border-b-2 transition-colors ${
                      authMode === "login"
                        ? "border-near-black text-near-black font-semibold"
                        : "border-transparent text-near-black/50"
                    }`}
                  >
                    Sign In
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setAuthMode("register");
                      setAuthError(null);
                    }}
                    className={`font-sans text-xs uppercase tracking-[0.18em] pb-1 border-b-2 transition-colors ${
                      authMode === "register"
                        ? "border-near-black text-near-black font-semibold"
                        : "border-transparent text-near-black/50"
                    }`}
                  >
                    Create Account
                  </button>
                </div>

                {authMode === "register" && (
                  <div>
                    <label className="block font-sans text-[10px] uppercase tracking-[0.18em] text-near-black/60 mb-1.5">
                      Full Name
                    </label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-lg border border-near-black/15 bg-white font-sans text-sm"
                    />
                  </div>
                )}

                <div>
                  <label className="block font-sans text-[10px] uppercase tracking-[0.18em] text-near-black/60 mb-1.5">
                    Email
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-near-black/15 bg-white font-sans text-sm"
                  />
                </div>

                <div>
                  <label className="block font-sans text-[10px] uppercase tracking-[0.18em] text-near-black/60 mb-1.5">
                    Password
                  </label>
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-near-black/15 bg-white font-sans text-sm"
                  />
                </div>

                {authError && (
                  <p role="alert" className="font-sans text-xs text-red-700">
                    {authError}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={authSubmitting}
                  className="w-full py-3 rounded-full bg-near-black text-ivory font-sans text-xs uppercase tracking-[0.2em] font-medium hover:bg-black transition-colors disabled:opacity-50"
                >
                  {authSubmitting
                    ? "Please wait..."
                    : authMode === "register"
                      ? "Create Account"
                      : "Sign In to Journal"}
                </button>
              </form>
            </div>
          ) : (
            <div className="space-y-12">
              {feedback && (
                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-near-black text-ivory font-sans text-xs">
                  <CheckCircle2 size={14} />
                  <span>{feedback}</span>
                </div>
              )}

              {/* A. Reading Overview & E. Reading Goals */}
              <section aria-label="Reading Overview" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                <div className="rounded-xl border border-near-black/10 bg-[#f9f8f4] p-5">
                  <span className="font-sans text-[10px] uppercase tracking-[0.18em] text-near-black/55 block">
                    Completed
                  </span>
                  <p className="font-serif text-4xl text-near-black mt-2">{completedCount}</p>
                </div>
                <div className="rounded-xl border border-near-black/10 bg-[#f9f8f4] p-5">
                  <span className="font-sans text-[10px] uppercase tracking-[0.18em] text-near-black/55 block">
                    Currently Reading
                  </span>
                  <p className="font-serif text-4xl text-near-black mt-2">{readingCount}</p>
                </div>
                <div className="rounded-xl border border-near-black/10 bg-[#f9f8f4] p-5">
                  <span className="font-sans text-[10px] uppercase tracking-[0.18em] text-near-black/55 block">
                    Want to Read
                  </span>
                  <p className="font-serif text-4xl text-near-black mt-2">{wantCount}</p>
                </div>
                <div className="rounded-xl border border-near-black/10 bg-[#f9f8f4] p-5">
                  <span className="font-sans text-[10px] uppercase tracking-[0.18em] text-near-black/55 block">
                    Avg Progress
                  </span>
                  <p className="font-serif text-4xl text-near-black mt-2">{avgProgress}%</p>
                </div>
                <form
                  onSubmit={saveReadingGoal}
                  className="rounded-xl border border-near-black/10 bg-[#f9f8f4] p-5 flex flex-col justify-between"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-sans text-[10px] uppercase tracking-[0.18em] text-near-black/55">
                      Annual Goal
                    </span>
                    <span className="font-sans text-xs font-medium text-near-black">
                      {completedCount} / {goalTarget}
                    </span>
                  </div>
                  <div className="w-full h-1.5 rounded-full bg-near-black/10 overflow-hidden my-3">
                    <div
                      className="h-full bg-near-black transition-all duration-500"
                      style={{ width: `${goalPct}%` }}
                    />
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      min="1"
                      max="365"
                      value={goalInput}
                      onChange={(e) => setGoalInput(e.target.value)}
                      aria-label="Annual reading goal"
                      className="w-16 px-2 py-1 rounded border border-near-black/15 bg-white font-sans text-xs"
                    />
                    <button
                      type="submit"
                      className="px-3 py-1 rounded-full bg-near-black text-ivory font-sans text-[10px] uppercase tracking-[0.14em]"
                    >
                      Save
                    </button>
                  </div>
                </form>
              </section>

              {/* B. Reading Status Filter Tabs */}
              <div className="flex flex-wrap items-center gap-2 border-b border-near-black/10 pb-4">
                {STATUS_TABS.map((tab) => (
                  <button
                    key={tab.value || "all"}
                    type="button"
                    onClick={() => setStatusFilter(tab.value)}
                    className={`px-4 py-2 rounded-full font-sans text-[11px] uppercase tracking-[0.16em] transition-colors ${
                      statusFilter === tab.value
                        ? "bg-near-black text-ivory"
                        : "bg-white border border-near-black/15 text-near-black/70 hover:text-near-black"
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {/* C. Reading Activity & D. Personal Notes */}
              {entriesLoading ? (
                <LoadingGridSkeleton count={4} />
              ) : entriesError ? (
                <ErrorState
                  title="Unable to Load Journal"
                  description={entriesError}
                  onRetry={loadSessionAndLibrary}
                />
              ) : visibleEntries.length === 0 ? (
                <EmptyState
                  title="Your Reading Journal is empty"
                  description="Save books from the Book Archive to begin tracking your reading status, progress, and personal notes."
                  actionLabel="Browse Book Archive"
                  onAction={() => router.push("/archive")}
                />
              ) : (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {visibleEntries.map((entry) => (
                    <article
                      key={entry.id}
                      className="rounded-2xl border border-near-black/10 bg-[#f9f8f4] p-6 space-y-4"
                    >
                      <div className="flex items-start gap-4">
                        {entry.book?.coverImage && (
                          <Link
                            href={`/books/${entry.book.id}`}
                            className="w-20 aspect-[2/3] rounded overflow-hidden bg-[#ece8df] flex-shrink-0"
                          >
                            <img
                              src={entry.book.coverImage}
                              alt={entry.book.title}
                              className="w-full h-full object-cover"
                            />
                          </Link>
                        )}
                        <div className="flex-1 min-w-0">
                          <Link href={`/books/${entry.bookId}`}>
                            <h3 className="font-serif text-2xl text-near-black hover:underline truncate">
                              {entry.book?.title || "Unavailable Volume"}
                            </h3>
                          </Link>
                          <p className="font-sans text-[11px] uppercase tracking-[0.15em] text-near-black/60">
                            {entry.book?.author || "Unknown Author"}
                          </p>
                          {entry.completedAt && (
                            <p className="font-sans text-[11px] text-near-black/55 mt-1">
                              Completed {new Date(entry.completedAt).toLocaleDateString()}
                            </p>
                          )}

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-4">
                            <select
                              value={entry.readingStatus}
                              disabled={savingId === entry.id}
                              onChange={(e) =>
                                updateEntry(entry.id, {
                                  readingStatus: e.target.value,
                                })
                              }
                              aria-label="Reading status"
                              className="px-3 py-2 rounded-lg border border-near-black/15 bg-white font-sans text-xs"
                            >
                              <option value="want_to_read">Want to Read</option>
                              <option value="currently_reading">Currently Reading</option>
                              <option value="completed">Completed</option>
                              <option value="on_hold">On Hold</option>
                            </select>

                            <div className="flex items-center gap-2">
                              <input
                                type="range"
                                min="0"
                                max="100"
                                value={entry.progressPercent}
                                onChange={(e) =>
                                  updateEntry(entry.id, {
                                    progressPercent: Number(e.target.value),
                                  })
                                }
                                aria-label="Reading progress percentage"
                                className="flex-1 accent-near-black"
                              />
                              <span className="font-sans text-xs w-10 text-right">
                                {entry.progressPercent}%
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 gap-3 pt-3 border-t border-near-black/10">
                        <div>
                          <label className="block font-sans text-[10px] uppercase tracking-[0.18em] text-near-black/55 mb-1">
                            Personal Notes
                          </label>
                          <textarea
                            rows={2}
                            defaultValue={entry.notes}
                            onBlur={(e) => {
                              if (e.target.value !== entry.notes) {
                                updateEntry(entry.id, { notes: e.target.value });
                              }
                            }}
                            placeholder="Write your reflections..."
                            className="w-full px-3 py-2 rounded-lg border border-near-black/15 bg-white font-sans text-xs"
                          />
                        </div>
                        <div>
                          <label className="block font-sans text-[10px] uppercase tracking-[0.18em] text-near-black/55 mb-1">
                            Favorite Quote
                          </label>
                          <input
                            type="text"
                            defaultValue={entry.favoriteQuote}
                            onBlur={(e) => {
                              if (e.target.value !== entry.favoriteQuote) {
                                updateEntry(entry.id, {
                                  favoriteQuote: e.target.value,
                                });
                              }
                            }}
                            placeholder="Save a memorable passage..."
                            className="w-full px-3 py-2 rounded-lg border border-near-black/15 bg-white font-sans text-xs italic"
                          />
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
