import Link from "next/link";
import PageHeader from "@/components/shared/PageHeader";
import SiteFooter from "@/components/shared/SiteFooter";
import SavedBooksPageClient from "@/components/shared/SavedBooksPageClient";

export const metadata = {
  title: "Saved Books | Lumora",
  description: "View and manage your saved books wishlist in Lumora.",
};

export default function SavedBooksPage() {
  return (
    <div className="min-h-screen w-full flex flex-col bg-ivory text-near-black">
      <PageHeader
        eyebrow="Personal Collection"
        title="Saved Books"
        description="Your curated wishlist of editions saved for future reading."
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Saved Books" }]}
        actions={
          <Link
            href="/archive"
            className="inline-block px-5 py-2.5 rounded-full bg-near-black text-ivory font-sans text-xs uppercase tracking-[0.16em]"
          >
            Browse Archive
          </Link>
        }
      />
      <main className="flex-1 px-6 md:px-12 py-12">
        <SavedBooksPageClient />
      </main>
      <SiteFooter />
    </div>
  );
}
