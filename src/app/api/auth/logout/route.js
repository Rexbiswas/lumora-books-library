import { cookies } from "next/headers";
import { apiError, apiSuccess } from "@backend/lib/errors";
import {
  SESSION_COOKIE_NAME,
  getSessionCookieOptions,
  invalidateSession,
} from "@backend/lib/auth";

export async function POST() {
  try {
    const cookieStore = await cookies();
    const rawToken = cookieStore.get(SESSION_COOKIE_NAME)?.value;

    if (rawToken) {
      await invalidateSession(rawToken).catch(() => {});
    }

    const response = apiSuccess({ loggedOut: true }, "Signed out successfully.");
    response.cookies.set(SESSION_COOKIE_NAME, "", {
      ...getSessionCookieOptions(new Date(0)),
      maxAge: 0,
    });

    return response;
  } catch (err) {
    return apiError(err);
  }
}
