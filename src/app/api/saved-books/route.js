import { apiError, apiSuccess, ValidationError } from "@backend/lib/errors";
import { requireAuth } from "@backend/lib/auth";
import { validatePagination } from "@backend/validations/common";
import { validateSavedBookCreatePayload } from "@backend/validations/library";
import {
  findSavedBooksByUser,
  saveBookForUser,
} from "@backend/repositories/savedBookRepository";

export async function GET(request) {
  try {
    const user = await requireAuth();
    const { searchParams } = new URL(request.url);
    const { page, limit } = validatePagination(searchParams);

    const result = await findSavedBooksByUser(user._id, { page, limit });
    return apiSuccess(result, "Saved books retrieved successfully.");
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

    const { bookId } = validateSavedBookCreatePayload(body);
    const savedBook = await saveBookForUser(user._id, bookId);

    return apiSuccess(
      { savedBook },
      "Book saved to your collection.",
      201
    );
  } catch (err) {
    return apiError(err);
  }
}
