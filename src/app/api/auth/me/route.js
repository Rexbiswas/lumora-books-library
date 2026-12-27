import { apiError, apiSuccess, UnauthorizedError } from "@backend/lib/errors";
import { getCurrentUser } from "@backend/lib/auth";

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      throw new UnauthorizedError("Not authenticated.");
    }

    return apiSuccess({ user }, "Authenticated user retrieved.");
  } catch (err) {
    return apiError(err);
  }
}
