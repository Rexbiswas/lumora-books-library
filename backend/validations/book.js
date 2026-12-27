import { ValidationError } from "@backend/lib/errors";
import { sanitizeString, validatePagination } from "@backend/validations/common";

const ALLOWED_SORTS = new Set([
  "newest",
  "rating",
  "title",
  "year",
  "price_asc",
  "price_desc",
]);

export function validateBookQueryParams(searchParams) {
  const { page, limit } = validatePagination(searchParams);
  const search = sanitizeString(searchParams.get("search") || searchParams.get("q") || "", {
    maxLength: 120,
  });
  const genre = sanitizeString(searchParams.get("genre") || "", { maxLength: 80 });
  const author = sanitizeString(searchParams.get("author") || "", { maxLength: 120 });
  const publisher = sanitizeString(searchParams.get("publisher") || "", { maxLength: 120 });
  const year = sanitizeString(searchParams.get("year") || "", { maxLength: 10 });
  const language = sanitizeString(searchParams.get("language") || "", { maxLength: 40 });

  const rawMinPrice = searchParams.get("minPrice");
  const rawMaxPrice = searchParams.get("maxPrice");
  const minPrice =
    rawMinPrice !== null && rawMinPrice !== "" ? Number(rawMinPrice) : undefined;
  const maxPrice =
    rawMaxPrice !== null && rawMaxPrice !== "" ? Number(rawMaxPrice) : undefined;

  if (minPrice !== undefined && (!Number.isFinite(minPrice) || minPrice < 0)) {
    throw new ValidationError("minPrice must be a non-negative number");
  }
  if (maxPrice !== undefined && (!Number.isFinite(maxPrice) || maxPrice < 0)) {
    throw new ValidationError("maxPrice must be a non-negative number");
  }

  const featuredParam = searchParams.get("featured");
  const bestsellerParam = searchParams.get("bestseller");
  const sortParam = sanitizeString(searchParams.get("sort") || "newest", { maxLength: 20 }).toLowerCase();

  if (!ALLOWED_SORTS.has(sortParam)) {
    throw new ValidationError(
      "Sort must be one of: newest, rating, title, year, price_asc, price_desc"
    );
  }

  let featured;
  if (featuredParam === "true") featured = true;
  else if (featuredParam === "false") featured = false;

  let bestseller;
  if (bestsellerParam === "true") bestseller = true;
  else if (bestsellerParam === "false") bestseller = false;

  return {
    page,
    limit,
    search,
    genre,
    author,
    publisher,
    year,
    language,
    minPrice,
    maxPrice,
    featured,
    bestseller,
    sort: sortParam,
  };
}

export function validateCreateBookPayload(payload) {
  if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
    throw new ValidationError("Request body must be a JSON object");
  }

  const title = sanitizeString(payload.title, { maxLength: 240 });
  const author = sanitizeString(payload.author, { maxLength: 160 });
  const genre = sanitizeString(payload.genre, { maxLength: 80 });

  if (title.length < 1 || author.length < 1 || genre.length < 1) {
    throw new ValidationError("Title, author, and genre are required");
  }

  const rawSlug = sanitizeString(payload.slug || title, { maxLength: 140 })
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
  const externalId = sanitizeString(payload.externalId || rawSlug, { maxLength: 120 });
  const slug = sanitizeString(payload.slug || `${rawSlug}-${externalId}`, { maxLength: 160 });

  const rating = payload.rating !== undefined ? Number(payload.rating) : 4.5;
  if (!Number.isFinite(rating) || rating < 0 || rating > 5) {
    throw new ValidationError("Rating must be between 0 and 5");
  }

  const price = payload.price !== undefined ? Number(payload.price) : 24;
  if (!Number.isFinite(price) || price < 0) {
    throw new ValidationError("Price must be a non-negative number");
  }

  const stock = payload.stock !== undefined ? Number(payload.stock) : 25;
  if (!Number.isInteger(stock) || stock < 0) {
    throw new ValidationError("Stock must be a non-negative integer");
  }

  return {
    externalId,
    slug,
    title,
    author,
    genre,
    description: sanitizeString(payload.description || "", { maxLength: 4000 }),
    coverImage: sanitizeString(payload.coverImage || "/placeholder-book.jpg", { maxLength: 1000 }),
    rating,
    price,
    pageCount: payload.pageCount !== undefined ? Math.max(1, Number(payload.pageCount) || 320) : 320,
    publishedDate: sanitizeString(payload.publishedDate || "", { maxLength: 40 }),
    isbn: sanitizeString(payload.isbn || "", { maxLength: 32 }),
    featured: Boolean(payload.featured),
    bestseller: Boolean(payload.bestseller),
    stock,
  };
}

export function validateUpdateBookPayload(payload) {
  if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
    throw new ValidationError("Request body must be a JSON object");
  }

  const updates = {};
  if (payload.title !== undefined) {
    const title = sanitizeString(payload.title, { maxLength: 240 });
    if (!title) throw new ValidationError("Title cannot be empty");
    updates.title = title;
  }
  if (payload.author !== undefined) {
    const author = sanitizeString(payload.author, { maxLength: 160 });
    if (!author) throw new ValidationError("Author cannot be empty");
    updates.author = author;
  }
  if (payload.genre !== undefined) {
    const genre = sanitizeString(payload.genre, { maxLength: 80 });
    if (!genre) throw new ValidationError("Genre cannot be empty");
    updates.genre = genre;
  }
  if (payload.description !== undefined) {
    updates.description = sanitizeString(payload.description, { maxLength: 4000 });
  }
  if (payload.coverImage !== undefined) {
    updates.coverImage = sanitizeString(payload.coverImage, { maxLength: 1000 });
  }
  if (payload.rating !== undefined) {
    const rating = Number(payload.rating);
    if (!Number.isFinite(rating) || rating < 0 || rating > 5) {
      throw new ValidationError("Rating must be between 0 and 5");
    }
    updates.rating = rating;
  }
  if (payload.price !== undefined) {
    const price = Number(payload.price);
    if (!Number.isFinite(price) || price < 0) {
      throw new ValidationError("Price must be a non-negative number");
    }
    updates.price = price;
  }
  if (payload.stock !== undefined) {
    const stock = Number(payload.stock);
    if (!Number.isInteger(stock) || stock < 0) {
      throw new ValidationError("Stock must be a non-negative integer");
    }
    updates.stock = stock;
  }
  if (payload.featured !== undefined) updates.featured = Boolean(payload.featured);
  if (payload.bestseller !== undefined) updates.bestseller = Boolean(payload.bestseller);

  if (Object.keys(updates).length === 0) {
    throw new ValidationError("No valid book fields provided for update");
  }

  return updates;
}
