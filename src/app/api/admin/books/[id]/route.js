import {
  apiError,
  apiSuccess,
  ConflictError,
  NotFoundError,
  ValidationError,
} from "@backend/lib/errors";
import { requireAdmin } from "@backend/lib/auth";
import { validateBookIdentifier } from "@backend/validations/common";
import { validateUpdateBookPayload } from "@backend/validations/book";
import {
  deleteBookByIdentifier,
  updateBookByIdentifier,
} from "@backend/repositories/bookRepository";

export async function PATCH(request, context) {
  try {
    await requireAdmin();

    const params = await context.params;
    const identifier = validateBookIdentifier(params?.id);

    let body;
    try {
      body = await request.json();
    } catch {
      throw new ValidationError("Invalid JSON request body.");
    }

    const updates = validateUpdateBookPayload(body);
    const book = await updateBookByIdentifier(identifier, updates);

    if (!book) {
      throw new NotFoundError("Book not found.");
    }

    return apiSuccess({ book }, "Book updated successfully.");
  } catch (err) {
    if (err?.code === 11000) {
      return apiError(
        new ConflictError("A book with this slug or legacyId already exists.")
      );
    }
    return apiError(err);
  }
}

export async function DELETE(_request, context) {
  try {
    await requireAdmin();

    const params = await context.params;
    const identifier = validateBookIdentifier(params?.id);

    const deleted = await deleteBookByIdentifier(identifier);
    if (!deleted) {
      throw new NotFoundError("Book not found.");
    }

    return apiSuccess({ deleted: true, book: deleted }, "Book deleted successfully.");
  } catch (err) {
    return apiError(err);
  }
}
