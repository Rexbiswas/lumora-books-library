import { apiError, apiSuccess } from "@backend/lib/errors";
import { findUniqueGenres } from "@backend/repositories/bookRepository";

export async function GET() {
  try {
    const genres = await findUniqueGenres();
    return apiSuccess({ genres }, "Book genres retrieved successfully.");
  } catch (err) {
    return apiError(err);
  }
}
