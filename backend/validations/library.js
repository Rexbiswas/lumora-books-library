import { ValidationError } from "@backend/lib/errors";
import {
  sanitizeString,
  validateBookIdentifier,
  validatePagination,
} from "@backend/validations/common";

const ALLOWED_LIBRARY_SORTS = new Set(["recent", "title", "rating"]);
const ALLOWED_READING_STATUSES = new Set([
  "want_to_read",
  "currently_reading",
  "completed",
  "on_hold",
]);

export function validateSavedBookCreatePayload(payload) {
  if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
    throw new ValidationError("Request body must be a JSON object.");
  }

  if ("userId" in payload || "_id" in payload) {
    throw new ValidationError("Unsupported field in saved book payload.");
  }

  const rawId = payload.bookId ?? payload.identifier;
  const bookId = validateBookIdentifier(rawId);

  return { bookId };
}

export function validateLibraryQueryParams(searchParams) {
  const { page, limit } = validatePagination(searchParams);
  const search = sanitizeString(
    searchParams.get("search") || searchParams.get("q") || "",
    { maxLength: 120 }
  );
  const genre = sanitizeString(searchParams.get("genre") || "", {
    maxLength: 60,
  });
  const status = sanitizeString(searchParams.get("status") || "", {
    maxLength: 30,
  }).toLowerCase();
  const sort = sanitizeString(searchParams.get("sort") || "recent", {
    maxLength: 20,
  }).toLowerCase();

  if (status && !ALLOWED_READING_STATUSES.has(status)) {
    throw new ValidationError(
      "Status must be one of: want_to_read, currently_reading, completed, on_hold."
    );
  }

  if (!ALLOWED_LIBRARY_SORTS.has(sort)) {
    throw new ValidationError("Sort must be one of: recent, title, rating.");
  }

  return {
    page,
    limit,
    search,
    genre,
    status,
    sort,
  };
}

export function validateLibraryEntryUpdatePayload(payload) {
  if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
    throw new ValidationError("Request body must be a JSON object.");
  }

  if ("userId" in payload || "_id" in payload || "bookId" in payload) {
    throw new ValidationError("Unsupported field in library update payload.");
  }

  const updates = {};

  if (payload.readingStatus !== undefined) {
    const status = sanitizeString(payload.readingStatus, { maxLength: 30 }).toLowerCase();
    if (!ALLOWED_READING_STATUSES.has(status)) {
      throw new ValidationError(
        "readingStatus must be one of: want_to_read, currently_reading, completed, on_hold."
      );
    }
    updates.readingStatus = status;
    updates.completedAt = status === "completed" ? new Date() : null;
  }

  if (payload.progressPercent !== undefined) {
    const pct = Number(payload.progressPercent);
    if (!Number.isFinite(pct) || pct < 0 || pct > 100) {
      throw new ValidationError("progressPercent must be between 0 and 100.");
    }
    updates.progressPercent = Math.round(pct);
    if (updates.progressPercent === 100 && updates.readingStatus === undefined) {
      updates.readingStatus = "completed";
      updates.completedAt = new Date();
    }
  }

  if (payload.notes !== undefined) {
    updates.notes = sanitizeString(payload.notes, { maxLength: 2000 });
  }

  if (payload.favoriteQuote !== undefined) {
    updates.favoriteQuote = sanitizeString(payload.favoriteQuote, { maxLength: 600 });
  }

  if (Object.keys(updates).length === 0) {
    throw new ValidationError("At least one valid journal field is required.");
  }

  return updates;
}
