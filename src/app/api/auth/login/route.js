import {
  apiError,
  apiSuccess,
  ForbiddenError,
  UnauthorizedError,
  ValidationError,
} from "@backend/lib/errors";
import { enforceRateLimit } from "@backend/lib/rateLimit";
import {
  SESSION_COOKIE_NAME,
  createSession,
  getSessionCookieOptions,
  serializeSafeUser,
  verifyPassword,
} from "@backend/lib/auth";
import { validateLoginPayload } from "@backend/validations/auth";
import { findUserByEmail } from "@backend/repositories/userRepository";

export async function POST(request) {
  try {
    enforceRateLimit(request, {
      namespace: "auth:login",
      limit: 12,
      windowMs: 60_000,
    });

    let body;
    try {
      body = await request.json();
    } catch {
      throw new ValidationError("Invalid JSON request body.");
    }

    const { email, password } = validateLoginPayload(body);
    const user = await findUserByEmail(email, { includePassword: true });

    if (!user || !verifyPassword(password, user.passwordHash)) {
      throw new UnauthorizedError("Invalid email or password.");
    }

    if (user.isActive === false) {
      throw new ForbiddenError("This account has been deactivated.");
    }

    const { rawToken, expiresAt } = await createSession(user._id);
    const response = apiSuccess(
      { user: serializeSafeUser(user) },
      "Signed in successfully."
    );

    response.cookies.set(
      SESSION_COOKIE_NAME,
      rawToken,
      getSessionCookieOptions(expiresAt)
    );

    return response;
  } catch (err) {
    return apiError(err);
  }
}
