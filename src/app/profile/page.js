import JournalClient from "@/components/journal/JournalClient";

export const metadata = {
  title: "My Profile | Lumora",
  description: "Manage your Lumora account, reading preferences, and annual reading target.",
};

export default function ProfilePage() {
  return <JournalClient />;
}
