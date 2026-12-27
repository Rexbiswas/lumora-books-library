import mongoose from "mongoose";
import { connectDB } from "@backend/lib/db";
import { NotFoundError } from "@backend/lib/errors";
import SavedBook from "@backend/models/SavedBook";
import {
  findBookByIdentifier,
  serializeBook,
} from "@backend/repositories/bookRepository";

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function serializeSavedBook(row, bookDoc) {
  const book = bookDoc ? serializeBook(bookDoc) : null;
  return {
    id: String(row._id),
    bookId: book ? book.id : String(row.bookId),
    readingStatus: row.readingStatus || "want_to_read",
    progressPercent: typeof row.progressPercent === "number" ? row.progressPercent : 0,
    notes: row.notes || "",
    favoriteQuote: row.favoriteQuote || "",
    completedAt: row.completedAt ? new Date(row.completedAt).toISOString() : null,
    savedAt: row.createdAt ? new Date(row.createdAt).toISOString() : null,
    updatedAt: row.updatedAt ? new Date(row.updatedAt).toISOString() : null,
    unavailable: !book,
    book,
  };
}

export async function findSavedBooksByUser(
  userId,
  { page = 1, limit = 12 } = {}
) {
  await connectDB();

  const skip = (page - 1) * limit;
  const [rows, total] = await Promise.all([
    SavedBook.find({ userId })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate("bookId")
      .lean(),
    SavedBook.countDocuments({ userId }),
  ]);

  return {
    items: rows.map((row) => serializeSavedBook(row, row.bookId)),
    total,
    page,
    limit,
    totalPages: Math.ceil(total / limit),
  };
}

export async function findPersonalLibrary(
  userId,
  { page = 1, limit = 12, search = "", genre = "", status = "", sort = "recent" } = {}
) {
  await connectDB();

  const userObjectId = new mongoose.Types.ObjectId(String(userId));
  const skip = (page - 1) * limit;

  const matchStage = { userId: userObjectId };
  if (status) {
    matchStage.readingStatus = status;
  }

  const pipeline = [
    { $match: matchStage },
    {
      $lookup: {
        from: "books",
        localField: "bookId",
        foreignField: "_id",
        as: "bookDoc",
      },
    },
    {
      $unwind: {
        path: "$bookDoc",
        preserveNullAndEmptyArrays: true,
      },
    },
  ];

  const bookFilters = [];
  if (genre) {
    bookFilters.push({
      "bookDoc.genre": new RegExp(`^${escapeRegex(genre.trim())}$`, "i"),
    });
  }
  if (search.trim()) {
    const safeSearch = new RegExp(escapeRegex(search.trim()), "i");
    bookFilters.push({
      $or: [
        { "bookDoc.title": safeSearch },
        { "bookDoc.author": safeSearch },
        { "bookDoc.genre": safeSearch },
      ],
    });
  }

  if (bookFilters.length > 0) {
    pipeline.push({
      $match:
        bookFilters.length === 1 ? bookFilters[0] : { $and: bookFilters },
    });
  }

  let sortStage = { createdAt: -1 };
  if (sort === "title") {
    sortStage = { "bookDoc.title": 1, createdAt: -1 };
  } else if (sort === "rating") {
    sortStage = { "bookDoc.rating": -1, createdAt: -1 };
  }

  pipeline.push(
    { $sort: sortStage },
    {
      $facet: {
        items: [{ $skip: skip }, { $limit: limit }],
        meta: [{ $count: "total" }],
      },
    }
  );

  const [result] = await SavedBook.aggregate(pipeline);
  const rawItems = result?.items || [];
  const total = result?.meta?.[0]?.total || 0;

  return {
    items: rawItems.map((row) => serializeSavedBook(row, row.bookDoc || null)),
    total,
    page,
    limit,
    totalPages: Math.ceil(total / limit),
  };
}

export async function saveBookForUser(userId, bookIdentifier) {
  await connectDB();

  const book = await findBookByIdentifier(bookIdentifier);
  if (!book) {
    throw new NotFoundError("Book not found.");
  }

  let savedRow;
  try {
    savedRow = await SavedBook.findOneAndUpdate(
      { userId, bookId: book._id },
      { $setOnInsert: { userId, bookId: book._id } },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    ).lean();
  } catch (err) {
    if (err?.code === 11000) {
      savedRow = await SavedBook.findOne({
        userId,
        bookId: book._id,
      }).lean();
    } else {
      throw err;
    }
  }

  return serializeSavedBook(savedRow, book);
}

export async function removeSavedBookForUser(userId, identifier) {
  await connectDB();

  let deleted = null;

  if (mongoose.Types.ObjectId.isValid(identifier)) {
    deleted = await SavedBook.findOneAndDelete({
      _id: identifier,
      userId,
    }).lean();
  }

  if (!deleted) {
    const book = await findBookByIdentifier(identifier);
    if (book) {
      deleted = await SavedBook.findOneAndDelete({
        userId,
        bookId: book._id,
      }).lean();
    }
  }

  if (!deleted) {
    throw new NotFoundError("Saved book not found.");
  }

  return {
    deleted: true,
    id: String(deleted._id),
  };
}

export async function updateLibraryEntryForUser(userId, identifier, updates) {
  await connectDB();

  let target = null;
  if (mongoose.Types.ObjectId.isValid(identifier)) {
    target = await SavedBook.findOneAndUpdate(
      { _id: identifier, userId },
      { $set: updates },
      { new: true, runValidators: true }
    )
      .populate("bookId")
      .lean();
  }

  if (!target) {
    const book = await findBookByIdentifier(identifier);
    if (book) {
      target = await SavedBook.findOneAndUpdate(
        { userId, bookId: book._id },
        { $set: updates },
        { new: true, runValidators: true }
      )
        .populate("bookId")
        .lean();
    }
  }

  if (!target) {
    throw new NotFoundError("Library entry not found.");
  }

  return serializeSavedBook(target, target.bookId);
}

export async function isBookSavedByUser(userId, bookIdentifier) {
  await connectDB();

  const book = await findBookByIdentifier(bookIdentifier);
  if (!book) {
    throw new NotFoundError("Book not found.");
  }

  const existing = await SavedBook.exists({ userId, bookId: book._id });
  return {
    saved: Boolean(existing),
    bookId: book.id,
  };
}
