"use client";

import { useState } from "react";
import { X } from "lucide-react";
import PageHeader from "@/components/shared/PageHeader";
import SiteFooter from "@/components/shared/SiteFooter";
import {
  LITERARY_AWARDS,
  LITERARY_MOVEMENTS,
  LITERARY_TIMELINE,
  VERIFIED_AUTHORS,
} from "@/lib/literaryData";

export default function LiteraryWorldClient() {
  const [selectedAuthor, setSelectedAuthor] = useState(null);

  return (
    <div className="min-h-screen w-full flex flex-col bg-ivory text-near-black">
      <PageHeader
        theme="dark"
        eyebrow="Editorial Magazine"
        title="The Literary World"
        description="An archival companion to the authors, movements, honors, and historical turning points that shaped modern literature."
        breadcrumbs={[
          { label: "Home", href: "/" },
          { label: "Literary World" },
        ]}
      />

      <main className="flex-1 w-full">
        {/* A. Literary Introduction */}
        <section className="px-6 md:px-12 py-14 md:py-20 border-b border-near-black/10">
          <div className="lumora-container grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-4">
              <span className="lumora-eyebrow text-near-black/55 block">
                01 — Editorial Preface
              </span>
            </div>
            <div className="lg:col-span-8 max-w-2xl space-y-4">
              <h2 className="font-serif text-3xl md:text-4xl leading-tight text-near-black">
                Every enduring book belongs to a lineage of ideas, craft, and historical moment.
              </h2>
              <p className="font-sans text-sm md:text-base leading-[1.75] text-near-black/75">
                The Literary World brings together verified profiles of influential writers, six defining literary movements from the Renaissance to Postmodernism, major international awards, and a chronological timeline of landmark publications.
              </p>
            </div>
          </div>
        </section>

        {/* B. Author Directory */}
        <section className="px-6 md:px-12 py-14 md:py-20 border-b border-near-black/10 bg-[#f6f4ed]">
          <div className="lumora-container">
            <div className="mb-10">
              <span className="lumora-eyebrow text-near-black/55 block mb-2">
                02 — Author Directory
              </span>
              <h2 className="lumora-section-title text-near-black">
                Voices &amp; Lineages
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
              {VERIFIED_AUTHORS.map((author) => (
                <article
                  key={author.id}
                  className="rounded-xl border border-near-black/10 bg-ivory p-5 flex flex-col justify-between"
                >
                  <div>
                    <div className="aspect-[4/3] w-full rounded-lg overflow-hidden bg-[#ece8df] mb-4">
                      <img
                        src={author.portrait}
                        alt={author.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <span className="font-sans text-[10px] uppercase tracking-[0.18em] text-near-black/55 block">
                      {author.nationality} · {author.years}
                    </span>
                    <h3 className="font-serif text-2xl text-near-black mt-1">
                      {author.name}
                    </h3>
                    <p className="font-sans text-xs text-near-black/70 leading-relaxed mt-2 line-clamp-3">
                      {author.biography}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => setSelectedAuthor(author)}
                    className="mt-5 pt-3 border-t border-near-black/10 text-left font-sans text-[11px] uppercase tracking-[0.18em] text-near-black hover:underline"
                  >
                    Read Dossier →
                  </button>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* C. Literary Movements */}
        <section className="px-6 md:px-12 py-14 md:py-20 border-b border-near-black/10">
          <div className="lumora-container">
            <div className="mb-10">
              <span className="lumora-eyebrow text-near-black/55 block mb-2">
                03 — Literary Movements
              </span>
              <h2 className="lumora-section-title text-near-black">
                Periods &amp; Aesthetics
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {LITERARY_MOVEMENTS.map((movement) => (
                <article
                  key={movement.id}
                  className="rounded-2xl border border-near-black/10 bg-[#f9f8f4] p-6 space-y-4"
                >
                  <div>
                    <span className="font-sans text-[10px] uppercase tracking-[0.18em] text-near-black/55">
                      {movement.period}
                    </span>
                    <h3 className="font-serif text-2xl text-near-black mt-1">
                      {movement.name}
                    </h3>
                  </div>
                  <p className="font-sans text-xs leading-relaxed text-near-black/75">
                    {movement.introduction}
                  </p>
                  <p className="font-sans text-xs leading-relaxed text-near-black/60">
                    {movement.context}
                  </p>
                  <div className="pt-3 border-t border-near-black/10 space-y-1.5 font-sans text-[11px]">
                    <p>
                      <span className="text-near-black/50">Authors:</span>{" "}
                      <span className="text-near-black">
                        {movement.authors.join(", ")}
                      </span>
                    </p>
                    <p>
                      <span className="text-near-black/50">Key Works:</span>{" "}
                      <span className="italic text-near-black">
                        {movement.representativeBooks.join(", ")}
                      </span>
                    </p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* D. Literary Awards */}
        <section className="px-6 md:px-12 py-14 md:py-20 border-b border-near-black/10 bg-near-black text-ivory">
          <div className="lumora-container">
            <div className="mb-10">
              <span className="lumora-eyebrow text-ivory/55 block mb-2">
                04 — Honors &amp; Prizes
              </span>
              <h2 className="lumora-section-title text-ivory">
                Major Literary Awards
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {LITERARY_AWARDS.map((award) => (
                <article
                  key={award.id}
                  className="rounded-2xl border border-ivory/15 bg-white/[0.03] p-6 space-y-3"
                >
                  <div className="flex items-center justify-between gap-4">
                    <h3 className="font-serif text-2xl text-ivory">
                      {award.name}
                    </h3>
                    <span className="font-sans text-[10px] uppercase tracking-[0.18em] text-ivory/55">
                      Est. {award.established}
                    </span>
                  </div>
                  <p className="font-sans text-[11px] uppercase tracking-[0.14em] text-ivory/60">
                    {award.scope}
                  </p>
                  <p className="font-sans text-xs leading-relaxed text-ivory/75">
                    {award.description}
                  </p>
                  <div className="pt-3 border-t border-ivory/10 font-sans text-xs text-ivory/80">
                    <span className="text-ivory/45">Notable Winners: </span>
                    {award.notableWinners.join(" · ")}
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* E. Literary Timeline */}
        <section className="px-6 md:px-12 py-14 md:py-20">
          <div className="lumora-container">
            <div className="mb-10">
              <span className="lumora-eyebrow text-near-black/55 block mb-2">
                05 — Chronology
              </span>
              <h2 className="lumora-section-title text-near-black">
                Literary Timeline
              </h2>
            </div>

            <div className="border-l border-near-black/15 pl-6 md:pl-10 space-y-8">
              {LITERARY_TIMELINE.map((milestone) => (
                <div key={milestone.period} className="relative">
                  <span className="font-sans text-[11px] uppercase tracking-[0.2em] text-near-black/55 block">
                    {milestone.period}
                  </span>
                  <h3 className="font-serif text-2xl text-near-black mt-1">
                    {milestone.title}
                  </h3>
                  <p className="font-sans text-sm text-near-black/70 mt-1.5 max-w-2xl">
                    {milestone.summary}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      {/* Author Detail Modal */}
      {selectedAuthor && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={selectedAuthor.name}
          className="fixed inset-0 z-[90] bg-black/50 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setSelectedAuthor(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-w-lg w-full rounded-2xl bg-ivory text-near-black p-6 sm:p-8 shadow-2xl border border-near-black/10 space-y-4"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="font-sans text-[10px] uppercase tracking-[0.2em] text-near-black/55">
                  {selectedAuthor.nationality} · {selectedAuthor.years}
                </span>
                <h3 className="font-serif text-3xl text-near-black mt-1">
                  {selectedAuthor.name}
                </h3>
                <p className="font-sans text-xs text-near-black/60 mt-0.5">
                  {selectedAuthor.movement}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedAuthor(null)}
                aria-label="Close author details"
                className="p-2 rounded-full hover:bg-near-black/5"
              >
                <X size={18} />
              </button>
            </div>
            <p className="font-sans text-sm leading-relaxed text-near-black/75">
              {selectedAuthor.biography}
            </p>
            <div className="pt-3 border-t border-near-black/10">
              <span className="font-sans text-[10px] uppercase tracking-[0.18em] text-near-black/55 block mb-2">
                Notable Works
              </span>
              <ul className="space-y-1 font-serif text-lg text-near-black">
                {selectedAuthor.notableWorks.map((work) => (
                  <li key={work}>{work}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}

      <SiteFooter />
    </div>
  );
}
