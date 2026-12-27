import { apiError, apiSuccess, ValidationError } from "@backend/lib/errors";
import { requireAuth } from "@backend/lib/auth";
import { validateCartAddPayload } from "@backend/validations/cart";
import {
  addToCartForUser,
  clearCartForUser,
  getCartForUser,
} from "@backend/repositories/cartRepository";

export async function GET() {
  try {
    const user = await requireAuth();
    const cart = await getCartForUser(user._id);
    return apiSuccess(cart, "Cart retrieved successfully.");
  } catch (err) {
    return apiError(err);
  }
}

export async function POST(request) {
  try {
    const user = await requireAuth();

    let body;
    try {
      body = await request.json();
    } catch {
      throw new ValidationError("Invalid JSON request body.");
    }

    const { bookId, quantity } = validateCartAddPayload(body);
    const result = await addToCartForUser(user._id, bookId, quantity);

    return apiSuccess(result, "Book added to cart.", 201);
  } catch (err) {
    return apiError(err);
  }
}

export async function DELETE() {
  try {
    const user = await requireAuth();
    const result = await clearCartForUser(user._id);
    return apiSuccess(result, "Cart cleared successfully.");
  } catch (err) {
    return apiError(err);
  }
}
