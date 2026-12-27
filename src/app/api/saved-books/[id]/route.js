import { apiError, apiSuccess } from "@backend/lib/errors";
import { requireAuth } from "@backend/lib/auth";
import { validateBookIdentifier } from "@backend/validations/common";
import { removeSavedBookForUser } from "@backend/repositories/savedBookRepository";

export async function DELETE(_request, context) {
  try {
    const user = await requireAuth();
    const params = await context.params;
    const identifier = validateBookIdentifier(params?.id);

    const result = await removeSavedBookForUser(user._id, identifier);
    return apiSuccess(result, "Book removed from saved collection.");
  } catch (err) {
    return apiError(err);
  }
}
