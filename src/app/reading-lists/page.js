import Link from "next/link";
import PageHeader from "@/components/shared/PageHeader";
import SiteFooter from "@/components/shared/SiteFooter";
import { MOOD_CATEGORIES } from "@/lib/moods";

export const metadata = {
  title: "Reading Lists | Lumora",
  description: "Curated reading lists organized by mood and literary theme.",
};

export default function ReadingListsPage() {
  return (
    <div className="min-h-screen w-full flex flex-col bg-ivory text-near-black">
      <PageHeader
        eyebrow="Discover"
        title="Curated Reading Lists"
        description="Explore themed literary pathways across Lumora's eight signature moods and genres."
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Reading Lists" }]}
      />
      <main className="flex-1 px-6 md:px-12 py-12">
        <div className="lumora-container grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {MOOD_CATEGORIES.map((mood, idx) => (
            <Link
              key={mood.slug}
              href={`/archive`}
              className="rounded-2xl border border-near-black/10 bg-[#f9f8f4] p-6 hover:border-near-black transition-colors block"
            >
              <span className="font-sans text-[10px] uppercase tracking-[0.2em] text-near-black/45">
                List {String(idx + 1).padStart(2, "0")}
              </span>
              <h2 className="font-serif text-3xl text-near-black mt-2">{mood.label}</h2>
              <p className="font-sans text-xs text-near-black/65 mt-2">
                Open the Book Archive to filter editions in {mood.label}.
              </p>
            </Link>
          ))}
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
