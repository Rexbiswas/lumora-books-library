import Link from "next/link";
import PageHeader from "@/components/shared/PageHeader";
import SiteFooter from "@/components/shared/SiteFooter";

export const metadata = {
  title: "Book Clubs | Lumora",
  description: "Community reading circles and upcoming seasonal discussions on Lumora.",
};

export default function BookClubsPage() {
  return (
    <div className="min-h-screen w-full flex flex-col bg-ivory text-near-black">
      <PageHeader
        eyebrow="Community"
        title="Book Clubs"
        description="Editorial reading circles and shared literary discussions (community scheduling launching in a future phase)."
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Book Clubs" }]}
      />
      <main className="flex-1 px-6 md:px-12 py-14">
        <div className="lumora-container max-w-2xl rounded-2xl border border-near-black/10 bg-[#f9f8f4] p-8 text-center">
          <span className="font-sans text-[10px] uppercase tracking-[0.2em] text-near-black/55">
            Upcoming Community Feature
          </span>
          <h2 className="font-serif text-3xl text-near-black mt-2 mb-3">
            Seasonal Reading Circles
          </h2>
          <p className="font-sans text-sm text-near-black/70 leading-relaxed mb-6">
            In the meantime, track your personal reading notes and favorite passages in your Reading Journal.
          </p>
          <Link
            href="/journal"
            className="inline-block px-6 py-3 rounded-full bg-near-black text-ivory font-sans text-xs uppercase tracking-[0.18em]"
          >
            Open Reading Journal
          </Link>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
