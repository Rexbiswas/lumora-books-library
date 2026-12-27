"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useLumora } from "@/context/LumoraContext";
import { EmptyState } from "@/components/shared/StateViews";
import LuxuryBookCard from "@/components/shared/LuxuryBookCard";
import BookDetailDrawer from "@/components/BookDetailDrawer";

export default function SavedBooksPageClient() {
  const router = useRouter();
  const { savedBooks } = useLumora();
  const [drawerBook, setDrawerBook] = useState(null);

  if (!savedBooks || savedBooks.length === 0) {
    return (
      <EmptyState
        title="No saved books yet"
        description="Explore the Book Archive and bookmark editions to build your personal wishlist."
        actionLabel="Explore Book Archive"
        onAction={() => router.push("/archive")}
      />
    );
  }

  return (
    <>
      <div className="lumora-container grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
        {savedBooks.map((book) => (
          <LuxuryBookCard
            key={book.id}
            book={book}
            variant="saved"
            onInspect={setDrawerBook}
          />
        ))}
      </div>
      <BookDetailDrawer
        book={drawerBook}
        onClose={() => setDrawerBook(null)}
      />
    </>
  );
}
