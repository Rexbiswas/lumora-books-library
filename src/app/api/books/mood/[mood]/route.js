import { apiError, apiSuccess } from "@backend/lib/errors";
import { findBooksByMood } from "@backend/repositories/bookRepository";
import {
  validateMoodParam,
  validateMoodQueryParams,
} from "@backend/validations/mood";

export async function GET(request, context) {
  try {
    const params = await context.params;
    const mood = validateMoodParam(params?.mood);

    const { searchParams } = new URL(request.url);
    const { page, limit, genre } = validateMoodQueryParams(searchParams);

    const result = await findBooksByMood({
      mood,
      genre,
      page,
      limit,
    });

    return apiSuccess(
      result,
      `Books for mood "${mood.label}" retrieved successfully.`
    );
  } catch (err) {
    return apiError(err);
  }
}
