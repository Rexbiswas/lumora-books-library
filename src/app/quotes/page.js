import PageHeader from "@/components/shared/PageHeader";
import SiteFooter from "@/components/shared/SiteFooter";
import { VERIFIED_QUOTES } from "@/lib/literaryData";

export const metadata = {
  title: "Book Quotes | Lumora",
  description: "Memorable passages and verified literary quotations from classic and modern works.",
};

export default function QuotesPage() {
  return (
    <div className="min-h-screen w-full flex flex-col bg-ivory text-near-black">
      <PageHeader
        eyebrow="Community & Reflections"
        title="Book Quotes"
        description="Memorable lines and enduring passages from classic and contemporary literature."
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Book Quotes" }]}
      />
      <main className="flex-1 px-6 md:px-12 py-12">
        <div className="lumora-container grid grid-cols-1 md:grid-cols-2 gap-8">
          {VERIFIED_QUOTES.map((item) => (
            <blockquote key={item.id} className="rounded-2xl border border-near-black/10 bg-[#f9f8f4] p-8 flex flex-col justify-between">
              <p className="font-serif italic text-2xl sm:text-3xl leading-snug text-near-black">
                “{item.quote}”
              </p>
              <footer className="mt-6 pt-4 border-t border-near-black/10 font-sans text-xs text-near-black/65">
                <span className="font-semibold text-near-black">{item.author}</span> · {item.source}
              </footer>
            </blockquote>
          ))}
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
