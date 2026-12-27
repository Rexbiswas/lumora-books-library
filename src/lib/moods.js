export const MOOD_CATEGORIES = [
  { slug: "fiction", label: "Fiction" },
  { slug: "fantasy", label: "Fantasy" },
  { slug: "mystery", label: "Mystery" },
  { slug: "romance", label: "Romance" },
  { slug: "science", label: "Science" },
  { slug: "biography", label: "Biography" },
  { slug: "self-growth", label: "Self Growth" },
  { slug: "philosophy", label: "Philosophy" },
];

export function getMoodLabel(slug) {
  return MOOD_CATEGORIES.find((m) => m.slug === slug)?.label || slug;
}
