import mongoose from "mongoose";
import { connectDB } from "@backend/lib/db";
import {
  ConflictError,
  NotFoundError,
  ValidationError,
} from "@backend/lib/errors";
import CartItem from "@backend/models/CartItem";
import Book from "@backend/models/Book";
import {
  findBookByIdentifier,
  serializeBook,
} from "@backend/repositories/bookRepository";

function roundCurrency(value) {
  const num = Number(value);
  if (!Number.isFinite(num) || num < 0) return 0;
  return Math.round(num * 100) / 100;
}

function serializeCartRow(row, bookDoc) {
  const book = bookDoc ? serializeBook(bookDoc) : null;
  const hasStock =
    book && (typeof book.stock !== "number" || book.stock > 0);
  const unitPrice = book ? roundCurrency(book.price) : 0;
  const stockExceeded = Boolean(
    book && typeof book.stock === "number" && row.quantity > book.stock
  );
  const available = Boolean(book && hasStock && !stockExceeded);
  const subtotal = book && hasStock ? roundCurrency(unitPrice * row.quantity) : 0;

  return {
    id: String(row._id),
    bookId: book ? book.id : String(row.bookId),
    quantity: row.quantity,
    unitPrice,
    subtotal,
    available,
    unavailable: !book || !hasStock,
    stockExceeded,
    book,
    updatedAt: row.updatedAt ? new Date(row.updatedAt).toISOString() : null,
  };
}

function buildCartSummary(serializedItems) {
  let itemCount = 0;
  let total = 0;
  let hasUnavailableItems = false;

  for (const item of serializedItems) {
    if (item.unavailable || item.stockExceeded) {
      hasUnavailableItems = true;
    }
    if (!item.unavailable) {
      itemCount += item.quantity;
      total = roundCurrency(total + item.subtotal);
    }
  }

  return {
    items: serializedItems,
    itemCount,
    subtotal: total,
    total,
    currency: "USD",
    hasUnavailableItems,
  };
}

export async function getCartForUser(userId) {
  await connectDB();

  const rows = await CartItem.find({ userId })
    .sort({ createdAt: -1 })
    .populate("bookId")
    .lean();

  const items = rows.map((row) => serializeCartRow(row, row.bookId));
  return buildCartSummary(items);
}

export async function addToCartForUser(userId, bookIdentifier, quantity = 1) {
  await connectDB();

  const book = await findBookByIdentifier(bookIdentifier);
  if (!book) {
    throw new NotFoundError("Book not found.");
  }

  if (typeof book.stock === "number" && book.stock <= 0) {
    throw new ConflictError("This book is currently out of stock.");
  }

  const existing = await CartItem.findOne({
    userId,
    bookId: book._id,
  }).lean();

  const targetQuantity = (existing?.quantity || 0) + quantity;
  if (targetQuantity > 99) {
    throw new ValidationError("Cart quantity cannot exceed 99 per book.");
  }
  if (typeof book.stock === "number" && targetQuantity > book.stock) {
    throw new ConflictError(
      `Only ${book.stock} copies of "${book.title}" are currently in stock.`
    );
  }

  let updatedRow;
  if (existing) {
    updatedRow = await CartItem.findOneAndUpdate(
      { _id: existing._id, userId },
      { $set: { quantity: targetQuantity } },
      { new: true, runValidators: true }
    ).lean();
  } else {
    try {
      updatedRow = await CartItem.findOneAndUpdate(
        { userId, bookId: book._id },
        { $setOnInsert: { userId, bookId: book._id, quantity } },
        { upsert: true, new: true, runValidators: true, setDefaultsOnInsert: true }
      ).lean();
    } catch (err) {
      if (err?.code === 11000) {
        const raced = await CartItem.findOne({
          userId,
          bookId: book._id,
        }).lean();
        const mergedQty = Math.min(99, (raced?.quantity || 0) + quantity);
        if (typeof book.stock === "number" && mergedQty > book.stock) {
          throw new ConflictError(
            `Only ${book.stock} copies of "${book.title}" are currently in stock.`
          );
        }
        updatedRow = await CartItem.findOneAndUpdate(
          { userId, bookId: book._id },
          { $set: { quantity: mergedQty } },
          { new: true, runValidators: true }
        ).lean();
      } else {
        throw err;
      }
    }
  }

  const item = serializeCartRow(updatedRow, book);
  const cart = await getCartForUser(userId);
  return { item, cart };
}

async function findOwnedCartItem(userId, identifier) {
  let item = null;

  if (mongoose.Types.ObjectId.isValid(identifier)) {
    item = await CartItem.findOne({ _id: identifier, userId }).lean();
  }

  if (!item) {
    const book = await findBookByIdentifier(identifier);
    if (book) {
      item = await CartItem.findOne({ userId, bookId: book._id }).lean();
    }
  }

  return item;
}

export async function updateCartItemForUser(userId, identifier, quantity) {
  await connectDB();

  const existing = await findOwnedCartItem(userId, identifier);
  if (!existing) {
    throw new NotFoundError("Cart item not found.");
  }

  const book = await Book.findById(existing.bookId).lean();
  if (!book) {
    throw new ConflictError("This book is no longer available in the catalog.");
  }
  if (typeof book.stock === "number" && book.stock <= 0) {
    throw new ConflictError("This book is currently out of stock.");
  }
  if (typeof book.stock === "number" && quantity > book.stock) {
    throw new ConflictError(
      `Only ${book.stock} copies of "${book.title}" are currently in stock.`
    );
  }

  const updatedRow = await CartItem.findOneAndUpdate(
    { _id: existing._id, userId },
    { $set: { quantity } },
    { new: true, runValidators: true }
  ).lean();

  const item = serializeCartRow(updatedRow, book);
  const cart = await getCartForUser(userId);
  return { item, cart };
}

export async function removeCartItemForUser(userId, identifier) {
  await connectDB();

  const existing = await findOwnedCartItem(userId, identifier);
  if (!existing) {
    throw new NotFoundError("Cart item not found.");
  }

  await CartItem.deleteOne({ _id: existing._id, userId });
  const cart = await getCartForUser(userId);

  return {
    deleted: true,
    id: String(existing._id),
    cart,
  };
}

export async function clearCartForUser(userId) {
  await connectDB();

  const result = await CartItem.deleteMany({ userId });
  return {
    cleared: true,
    deletedCount: result.deletedCount || 0,
    cart: buildCartSummary([]),
  };
}
