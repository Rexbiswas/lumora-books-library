import mongoose from "mongoose";
import { connectDB } from "@backend/lib/db";
import Book from "@backend/models/Book";

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export function serializeBook(book) {
  if (!book) return null;
  return {
    id: book.externalId || String(book._id),
    _id: String(book._id),
    externalId: book.externalId,
    slug: book.slug,
    title: book.title,
    author: book.author,
    description: book.description,
    coverImage: book.coverImage,
    genre: book.genre,
    moods: Array.isArray(book.moods) ? book.moods : [],
    rating: book.rating,
    price: book.price,
    pageCount: book.pageCount,
    publishedDate: book.publishedDate,
    publisher: book.publisher || "",
    language: book.language || "English",
    isbn: book.isbn,
    featured: book.featured,
    bestseller: book.bestseller,
    stock: book.stock,
  };
}

export async function findBooks({
  query = "",
  genre = "",
  author = "",
  publisher = "",
  year = "",
  language = "",
  minPrice,
  maxPrice,
  featured,
  bestseller,
  sort = "newest",
  page = 1,
  limit = 12,
} = {}) {
  await connectDB();

  const filter = {};
  if (genre) {
    filter.genre = new RegExp(`^${escapeRegex(genre.trim())}$`, "i");
  }
  if (author) {
    filter.author = new RegExp(escapeRegex(author.trim()), "i");
  }
  if (publisher) {
    filter.publisher = new RegExp(escapeRegex(publisher.trim()), "i");
  }
  if (year) {
    filter.publishedDate = new RegExp(escapeRegex(year.trim()), "i");
  }
  if (language) {
    filter.language = new RegExp(`^${escapeRegex(language.trim())}$`, "i");
  }
  if (minPrice !== undefined || maxPrice !== undefined) {
    filter.price = {};
    if (minPrice !== undefined) filter.price.$gte = minPrice;
    if (maxPrice !== undefined) filter.price.$lte = maxPrice;
  }
  if (typeof featured === "boolean") {
    filter.featured = featured;
  }
  if (typeof bestseller === "boolean") {
    filter.bestseller = bestseller;
  }
  if (query.trim()) {
    const safeQuery = new RegExp(escapeRegex(query.trim()), "i");
    filter.$or = [
      { title: safeQuery },
      { author: safeQuery },
      { genre: safeQuery },
      { publisher: safeQuery },
    ];
  }

  let sortObj = { featured: -1, createdAt: -1 };
  if (sort === "rating") sortObj = { rating: -1, createdAt: -1 };
  else if (sort === "title") sortObj = { title: 1 };
  else if (sort === "year") sortObj = { publishedDate: -1, createdAt: -1 };
  else if (sort === "price_asc") sortObj = { price: 1, title: 1 };
  else if (sort === "price_desc") sortObj = { price: -1, title: 1 };

  const skip = (page - 1) * limit;
  const [rawItems, total] = await Promise.all([
    Book.find(filter).sort(sortObj).skip(skip).limit(limit).lean(),
    Book.countDocuments(filter),
  ]);

  return {
    items: rawItems.map(serializeBook),
    total,
    page,
    limit,
    totalPages: Math.ceil(total / limit),
  };
}

export async function findBookByIdentifier(identifier) {
  await connectDB();
  const conditions = [{ externalId: identifier }, { slug: identifier.toLowerCase() }];
  if (mongoose.Types.ObjectId.isValid(identifier)) {
    conditions.push({ _id: identifier });
  }
  const book = await Book.findOne({ $or: conditions }).lean();
  return serializeBook(book);
}

export async function findBooksByMood({
  mood,
  genre = "",
  page = 1,
  limit = 12,
} = {}) {
  await connectDB();

  const moodConditions = [{ moods: mood.slug }];
  if (Array.isArray(mood.genreFallbacks) && mood.genreFallbacks.length > 0) {
    const genreRegexes = mood.genreFallbacks.map(
      (g) => new RegExp(`^${escapeRegex(g)}$`, "i")
    );
    moodConditions.push({ genre: { $in: genreRegexes } });
  }

  const filter = { $or: moodConditions };
  if (genre.trim()) {
    filter.genre = new RegExp(`^${escapeRegex(genre.trim())}$`, "i");
  }

  const skip = (page - 1) * limit;
  const [rawItems, total] = await Promise.all([
    Book.find(filter)
      .sort({ featured: -1, rating: -1, createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Book.countDocuments(filter),
  ]);

  return {
    mood: mood.slug,
    label: mood.label,
    items: rawItems.map(serializeBook),
    total,
    page,
    limit,
    totalPages: Math.ceil(total / limit),
  };
}

export async function findUniqueGenres() {
  await connectDB();
  const genres = await Book.distinct("genre");
  return genres.filter(Boolean).sort((a, b) => a.localeCompare(b));
}

export async function createBook(bookData) {
  await connectDB();
  const created = await Book.create(bookData);
  return serializeBook(created.toObject());
}

export async function updateBookByIdentifier(identifier, updates) {
  await connectDB();
  const conditions = [{ externalId: identifier }, { slug: identifier.toLowerCase() }];
  if (mongoose.Types.ObjectId.isValid(identifier)) {
    conditions.push({ _id: identifier });
  }
  const updated = await Book.findOneAndUpdate(
    { $or: conditions },
    { $set: updates },
    { new: true, runValidators: true }
  ).lean();
  return serializeBook(updated);
}

export async function deleteBookByIdentifier(identifier) {
  await connectDB();
  const conditions = [{ externalId: identifier }, { slug: identifier.toLowerCase() }];
  if (mongoose.Types.ObjectId.isValid(identifier)) {
    conditions.push({ _id: identifier });
  }
  const deleted = await Book.findOneAndDelete({ $or: conditions }).lean();
  return serializeBook(deleted);
}

export async function upsertBookByExternalId(bookData) {
  await connectDB();
  const upserted = await Book.findOneAndUpdate(
    { externalId: bookData.externalId },
    { $set: bookData },
    { new: true, upsert: true, runValidators: true }
  ).lean();
  return serializeBook(upserted);
}
