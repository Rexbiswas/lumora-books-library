import JournalClient from "@/components/journal/JournalClient";

export const metadata = {
  title: "Reading Journal | Lumora",
  description:
    "Manage your personal reading journey, track reading status and progress, save margin notes, and set annual reading goals on Lumora.",
};

export default function JournalPage() {
  return <JournalClient />;
}
