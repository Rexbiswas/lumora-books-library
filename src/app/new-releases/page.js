import Link from "next/link";
import PageHeader from "@/components/shared/PageHeader";
import SiteFooter from "@/components/shared/SiteFooter";
import { INITIAL_LUMORA_BOOKS } from "@backend/lib/seedBooks";

export const metadata = {
  title: "New Releases | Lumora",
  description: "Discover newly cataloged editions and featured releases in Lumora.",
};

export default function NewReleasesPage() {
  const featured = INITIAL_LUMORA_BOOKS.filter((b) => b.featured).slice(0, 8);

  return (
    <div className="min-h-screen w-full flex flex-col bg-ivory text-near-black">
      <PageHeader
        eyebrow="Discover"
        title="New Releases"
        description="Recently cataloged editions and featured selections available in the Lumora archive."
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "New Releases" }]}
      />
      <main className="flex-1 px-6 md:px-12 py-12">
        <div className="lumora-container grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {featured.map((book) => (
            <Link
              key={book.externalId}
              href={`/books/${book.externalId}`}
              className="group rounded-xl border border-near-black/10 bg-[#f9f8f4] p-4 block hover:shadow-lg transition-shadow"
            >
              <div className="aspect-[2/3] rounded overflow-hidden bg-[#ece8df] mb-4">
                <img src={book.coverImage} alt={book.title} className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500" />
              </div>
              <span className="font-sans text-[9px] uppercase tracking-[0.18em] text-near-black/55">{book.genre}</span>
              <h2 className="font-serif text-xl text-near-black mt-1 line-clamp-1">{book.title}</h2>
              <p className="font-sans text-xs text-near-black/60">{book.author}</p>
            </Link>
          ))}
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
