import mongoose from "mongoose";

const savedBookSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    bookId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Book",
      required: true,
      index: true,
    },
    readingStatus: {
      type: String,
      enum: ["want_to_read", "currently_reading", "completed", "on_hold"],
      default: "want_to_read",
      index: true,
    },
    progressPercent: {
      type: Number,
      min: 0,
      max: 100,
      default: 0,
    },
    notes: {
      type: String,
      maxlength: 2000,
      default: "",
    },
    favoriteQuote: {
      type: String,
      maxlength: 600,
      default: "",
    },
    completedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

savedBookSchema.index({ userId: 1, bookId: 1 }, { unique: true });

const SavedBook =
  mongoose.models.SavedBook || mongoose.model("SavedBook", savedBookSchema);
export default SavedBook;
