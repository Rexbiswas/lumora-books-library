import { apiError, apiSuccess } from "@backend/lib/errors";
import { validatePagination } from "@backend/validations/common";
import { findBooks } from "@backend/repositories/bookRepository";

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const { page, limit } = validatePagination(searchParams);

    const result = await findBooks({
      bestseller: true,
      sort: "rating",
      page,
      limit,
    });

    return apiSuccess(result, "Bestselling books retrieved successfully.");
  } catch (err) {
    return apiError(err);
  }
}
