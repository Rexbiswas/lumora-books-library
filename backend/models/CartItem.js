import mongoose from "mongoose";

const cartItemSchema = new mongoose.Schema(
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
    quantity: {
      type: Number,
      required: true,
      min: 1,
      max: 99,
      default: 1,
    },
  },
  {
    timestamps: true,
  }
);

cartItemSchema.index({ userId: 1, bookId: 1 }, { unique: true });

const CartItem =
  mongoose.models.CartItem || mongoose.model("CartItem", cartItemSchema);
export default CartItem;
