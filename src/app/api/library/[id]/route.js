import { apiError, apiSuccess, ValidationError } from "@backend/lib/errors";
import { requireAuth } from "@backend/lib/auth";
import { validateBookIdentifier } from "@backend/validations/common";
import { validateLibraryEntryUpdatePayload } from "@backend/validations/library";
import { updateLibraryEntryForUser } from "@backend/repositories/savedBookRepository";

export async function PATCH(request, context) {
  try {
    const user = await requireAuth();
    const params = await context.params;
    const identifier = validateBookIdentifier(params?.id);

    let body;
    try {
      body = await request.json();
    } catch {
      throw new ValidationError("Invalid JSON request body.");
    }

    const updates = validateLibraryEntryUpdatePayload(body);
    const entry = await updateLibraryEntryForUser(user._id, identifier, updates);

    return apiSuccess({ entry }, "Reading journal entry updated.");
  } catch (err) {
    return apiError(err);
  }
}
