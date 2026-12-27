import { apiError, apiSuccess, ValidationError } from "@backend/lib/errors";
import { requireAuth } from "@backend/lib/auth";
import { validateBookIdentifier } from "@backend/validations/common";
import { validateCartUpdatePayload } from "@backend/validations/cart";
import {
  removeCartItemForUser,
  updateCartItemForUser,
} from "@backend/repositories/cartRepository";

export async function PATCH(request, context) {
  try {
    const user = await requireAuth();
    const params = await context.params;
    const identifier = validateBookIdentifier(params?.id);

    let body;
    try {
      body = await request.json();
    } catch {
      throw new ValidationError("Invalid JSON request body.");
    }

    const { quantity } = validateCartUpdatePayload(body);
    const result = await updateCartItemForUser(user._id, identifier, quantity);

    return apiSuccess(result, "Cart item updated successfully.");
  } catch (err) {
    return apiError(err);
  }
}

export async function DELETE(_request, context) {
  try {
    const user = await requireAuth();
    const params = await context.params;
    const identifier = validateBookIdentifier(params?.id);

    const result = await removeCartItemForUser(user._id, identifier);
    return apiSuccess(result, "Cart item removed successfully.");
  } catch (err) {
    return apiError(err);
  }
}
