import { apiError, apiSuccess } from "@backend/lib/errors";
import { requireAuth } from "@backend/lib/auth";
import { validateLibraryQueryParams } from "@backend/validations/library";
import { findPersonalLibrary } from "@backend/repositories/savedBookRepository";

export async function GET(request) {
  try {
    const user = await requireAuth();
    const { searchParams } = new URL(request.url);
    const { page, limit, search, genre, status, sort } =
      validateLibraryQueryParams(searchParams);

    const result = await findPersonalLibrary(user._id, {
      page,
      limit,
      search,
      genre,
      status,
      sort,
    });

    return apiSuccess(result, "Personal library retrieved successfully.");
  } catch (err) {
    return apiError(err);
  }
}
