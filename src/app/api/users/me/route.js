import {
  apiError,
  apiSuccess,
  NotFoundError,
  ValidationError,
} from "@backend/lib/errors";
import { requireAuth, serializeSafeUser } from "@backend/lib/auth";
import { validateProfileUpdatePayload } from "@backend/validations/auth";
import { updateUserProfileById } from "@backend/repositories/userRepository";

export async function GET() {
  try {
    const user = await requireAuth();
    return apiSuccess(
      { user: serializeSafeUser(user) },
      "User profile retrieved."
    );
  } catch (err) {
    return apiError(err);
  }
}

export async function PATCH(request) {
  try {
    const currentUser = await requireAuth();

    let body;
    try {
      body = await request.json();
    } catch {
      throw new ValidationError("Invalid JSON request body.");
    }

    const updates = validateProfileUpdatePayload(body);
    const updated = await updateUserProfileById(currentUser._id, updates);

    if (!updated) {
      throw new NotFoundError("User account not found.");
    }

    return apiSuccess(
      { user: serializeSafeUser(updated) },
      "User profile updated."
    );
  } catch (err) {
    return apiError(err);
  }
}
