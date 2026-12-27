import ArchiveClient from "@/components/archive/ArchiveClient";

export const metadata = {
  title: "Book Archive | Lumora",
  description:
    "Browse and filter Lumora's curated digital book archive by title, author, publisher, genre, publication year, and edition pricing.",
};

export default function ArchivePage() {
  return <ArchiveClient />;
}
