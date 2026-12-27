import { apiError, apiSuccess, NotFoundError } from "@backend/lib/errors";
import { validateBookIdentifier } from "@backend/validations/common";
import { findBookByIdentifier } from "@backend/repositories/bookRepository";

export async function GET(_request, context) {
  try {
    const params = await context.params;
    const identifier = validateBookIdentifier(params?.id);

    const book = await findBookByIdentifier(identifier);
    if (!book) {
      throw new NotFoundError("Book not found.");
    }

    return apiSuccess({ book }, "Book retrieved successfully.");
  } catch (err) {
    return apiError(err);
  }
}
