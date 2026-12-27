import { apiError, apiSuccess } from "@backend/lib/errors";
import { requireAuth } from "@backend/lib/auth";
import { validateBookIdentifier } from "@backend/validations/common";
import { isBookSavedByUser } from "@backend/repositories/savedBookRepository";

export async function GET(_request, context) {
  try {
    const user = await requireAuth();
    const params = await context.params;
    const bookId = validateBookIdentifier(params?.bookId);

    const result = await isBookSavedByUser(user._id, bookId);
    return apiSuccess(result, "Saved status checked.");
  } catch (err) {
    return apiError(err);
  }
}
