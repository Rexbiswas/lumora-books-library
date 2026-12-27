import mongoose from "mongoose";

const bookSchema = new mongoose.Schema(
  {
    externalId: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      index: true,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
      index: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 240,
    },
    author: {
      type: String,
      required: true,
      trim: true,
      maxlength: 160,
    },
    description: {
      type: String,
      default: "",
    },
    coverImage: {
      type: String,
      default: "/placeholder-book.jpg",
    },
    genre: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    moods: {
      type: [String],
      default: [],
      index: true,
    },
    rating: {
      type: Number,
      min: 0,
      max: 5,
      default: 4.5,
    },
    price: {
      type: Number,
      min: 0,
      default: 24,
    },
    pageCount: {
      type: Number,
      min: 1,
      default: 320,
    },
    publishedDate: {
      type: String,
      default: "",
    },
    publisher: {
      type: String,
      trim: true,
      default: "",
    },
    language: {
      type: String,
      trim: true,
      default: "English",
    },
    isbn: {
      type: String,
      trim: true,
      default: "",
    },
    featured: {
      type: Boolean,
      default: false,
      index: true,
    },
    bestseller: {
      type: Boolean,
      default: false,
      index: true,
    },
    stock: {
      type: Number,
      min: 0,
      default: 25,
    },
  },
  {
    timestamps: true,
  }
);

bookSchema.index({ title: "text", author: "text", genre: "text" });

const Book = mongoose.models.Book || mongoose.model("Book", bookSchema);
export default Book;
