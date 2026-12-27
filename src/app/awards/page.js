import PageHeader from "@/components/shared/PageHeader";
import SiteFooter from "@/components/shared/SiteFooter";
import { LITERARY_AWARDS } from "@/lib/literaryData";

export const metadata = {
  title: "Literary Awards | Lumora",
  description: "Explore major international literary awards, their history, and notable laureates.",
};

export default function AwardsPage() {
  return (
    <div className="min-h-screen w-full flex flex-col bg-ivory text-near-black">
      <PageHeader
        eyebrow="Community & Honors"
        title="Literary Awards"
        description="International honors celebrating enduring achievement in fiction, speculative writing, and literature."
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Literary Awards" }]}
      />
      <main className="flex-1 px-6 md:px-12 py-12">
        <div className="lumora-container grid grid-cols-1 md:grid-cols-2 gap-8">
          {LITERARY_AWARDS.map((award) => (
            <article key={award.id} className="rounded-2xl border border-near-black/10 bg-[#f9f8f4] p-7 space-y-3">
              <div className="flex items-center justify-between gap-4">
                <h2 className="font-serif text-3xl text-near-black">{award.name}</h2>
                <span className="font-sans text-[10px] uppercase tracking-[0.18em] text-near-black/55">
                  Est. {award.established}
                </span>
              </div>
              <p className="font-sans text-xs uppercase tracking-[0.14em] text-near-black/55">{award.scope}</p>
              <p className="font-sans text-sm text-near-black/75 leading-relaxed">{award.description}</p>
              <div className="pt-3 border-t border-near-black/10 font-sans text-xs text-near-black">
                <span className="text-near-black/50">Notable Winners: </span>
                {award.notableWinners.join(" · ")}
              </div>
            </article>
          ))}
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
