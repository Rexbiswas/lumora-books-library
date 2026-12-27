import {
  apiError,
  apiSuccess,
  ConflictError,
  ValidationError,
} from "@backend/lib/errors";
import { requireAdmin } from "@backend/lib/auth";
import { validateCreateBookPayload } from "@backend/validations/book";
import { createBook } from "@backend/repositories/bookRepository";

export async function POST(request) {
  try {
    await requireAdmin();

    let body;
    try {
      body = await request.json();
    } catch {
      throw new ValidationError("Invalid JSON request body.");
    }

    const bookData = validateCreateBookPayload(body);
    const book = await createBook(bookData);

    return apiSuccess({ book }, "Book created successfully.", 201);
  } catch (err) {
    if (err?.code === 11000) {
      return apiError(
        new ConflictError("A book with this slug or legacyId already exists.")
      );
    }
    return apiError(err);
  }
}
