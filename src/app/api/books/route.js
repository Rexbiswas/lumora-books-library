import { apiError, apiSuccess } from "@backend/lib/errors";
import { validateBookQueryParams } from "@backend/validations/book";
import { findBooks } from "@backend/repositories/bookRepository";

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const {
      page,
      limit,
      search,
      genre,
      author,
      publisher,
      year,
      language,
      minPrice,
      maxPrice,
      featured,
      bestseller,
      sort,
    } = validateBookQueryParams(searchParams);

    const result = await findBooks({
      query: search,
      genre,
      author,
      publisher,
      year,
      language,
      minPrice,
      maxPrice,
      featured,
      bestseller,
      sort,
      page,
      limit,
    });

    return apiSuccess(result, "Books retrieved successfully.");
  } catch (err) {
    return apiError(err);
  }
}
