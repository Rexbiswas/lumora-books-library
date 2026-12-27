import PageHeader from "@/components/shared/PageHeader";
import SiteFooter from "@/components/shared/SiteFooter";
import { VERIFIED_AUTHORS } from "@/lib/literaryData";

export const metadata = {
  title: "Authors | Lumora",
  description: "Explore verified literary profiles and notable works of influential authors.",
};

export default function AuthorsPage() {
  return (
    <div className="min-h-screen w-full flex flex-col bg-ivory text-near-black">
      <PageHeader
        eyebrow="Discover"
        title="Authors Directory"
        description="Verified biographies, literary movements, and notable works from writers across the Lumora archive."
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Authors" }]}
      />
      <main className="flex-1 px-6 md:px-12 py-12">
        <div className="lumora-container grid grid-cols-1 md:grid-cols-2 gap-8">
          {VERIFIED_AUTHORS.map((author) => (
            <article key={author.id} className="rounded-2xl border border-near-black/10 bg-[#f9f8f4] p-6 flex flex-col sm:flex-row gap-6">
              <img src={author.portrait} alt={author.name} className="w-full sm:w-36 aspect-[3/4] object-cover rounded-lg flex-shrink-0" />
              <div>
                <span className="font-sans text-[10px] uppercase tracking-[0.18em] text-near-black/55">
                  {author.nationality} · {author.years}
                </span>
                <h2 className="font-serif text-3xl text-near-black mt-1">{author.name}</h2>
                <p className="font-sans text-xs text-near-black/70 leading-relaxed mt-2">{author.biography}</p>
                <p className="font-sans text-xs text-near-black mt-3">
                  <span className="text-near-black/50">Notable: </span>
                  {author.notableWorks.join(", ")}
                </p>
              </div>
            </article>
          ))}
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
