import { ValidationError } from "@backend/lib/errors";
import {
  sanitizeString,
  validatePagination,
} from "@backend/validations/common";

export const LUMORA_MOODS = [
  {
    slug: "fiction",
    label: "Fiction",
    genreFallbacks: ["Fiction", "Classics", "Literary Fiction"],
  },
  {
    slug: "fantasy",
    label: "Fantasy",
    genreFallbacks: ["Fantasy", "Sci-Fi", "Science Fiction"],
  },
  {
    slug: "mystery",
    label: "Mystery",
    genreFallbacks: ["Mystery", "Thriller", "Suspense"],
  },
  {
    slug: "romance",
    label: "Romance",
    genreFallbacks: ["Romance", "Love"],
  },
  {
    slug: "science",
    label: "Science",
    genreFallbacks: ["Science", "Sci-Fi", "Science Fiction", "History"],
  },
  {
    slug: "biography",
    label: "Biography",
    genreFallbacks: ["Biography", "Memoir", "History"],
  },
  {
    slug: "self-growth",
    label: "Self Growth",
    genreFallbacks: ["Self Growth", "Self-Help", "Personal Development"],
  },
  {
    slug: "philosophy",
    label: "Philosophy",
    genreFallbacks: ["Philosophy", "Mindfulness", "Psychology"],
  },
];

const MOOD_BY_KEY = new Map();
for (const entry of LUMORA_MOODS) {
  MOOD_BY_KEY.set(entry.slug, entry);
  MOOD_BY_KEY.set(entry.label.toLowerCase(), entry);
  MOOD_BY_KEY.set(entry.label.toLowerCase().replace(/\s+/g, "-"), entry);
}

export function validateMoodParam(rawMood) {
  const cleaned = sanitizeString(decodeURIComponent(String(rawMood || "")), {
    maxLength: 60,
  })
    .toLowerCase()
    .replace(/\s+/g, "-");

  const matched = MOOD_BY_KEY.get(cleaned);
  if (!matched) {
    const allowed = LUMORA_MOODS.map((m) => m.slug).join(", ");
    throw new ValidationError(
      `Unsupported mood "${rawMood || ""}". Supported moods: ${allowed}.`
    );
  }

  return matched;
}

export function validateMoodQueryParams(searchParams) {
  const { page, limit } = validatePagination(searchParams);
  const genre = sanitizeString(searchParams.get("genre") || "", {
    maxLength: 60,
  });

  return {
    page,
    limit,
    genre,
  };
}
