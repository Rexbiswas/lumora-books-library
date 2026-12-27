import {
  apiError,
  apiSuccess,
  ConflictError,
  ValidationError,
} from "@backend/lib/errors";
import { enforceRateLimit } from "@backend/lib/rateLimit";
import {
  SESSION_COOKIE_NAME,
  createSession,
  getSessionCookieOptions,
  hashPassword,
  serializeSafeUser,
} from "@backend/lib/auth";
import { validateRegisterPayload } from "@backend/validations/auth";
import { createUser, findUserByEmail } from "@backend/repositories/userRepository";

export async function POST(request) {
  try {
    enforceRateLimit(request, {
      namespace: "auth:register",
      limit: 10,
      windowMs: 60_000,
    });

    let body;
    try {
      body = await request.json();
    } catch {
      throw new ValidationError("Invalid JSON request body.");
    }

    const { name, email, password } = validateRegisterPayload(body);

    const existing = await findUserByEmail(email);
    if (existing) {
      throw new ConflictError("An account with this email already exists.");
    }

    const passwordHash = hashPassword(password);
    const user = await createUser({
      name,
      email,
      passwordHash,
      role: "reader",
      isActive: true,
    });

    const { rawToken, expiresAt } = await createSession(user._id);
    const response = apiSuccess(
      { user: serializeSafeUser(user) },
      "Account registered successfully.",
      201
    );

    response.cookies.set(
      SESSION_COOKIE_NAME,
      rawToken,
      getSessionCookieOptions(expiresAt)
    );

    return response;
  } catch (err) {
    if (err?.code === 11000) {
      return apiError(
        new ConflictError("An account with this email already exists.")
      );
    }
    return apiError(err);
  }
}
