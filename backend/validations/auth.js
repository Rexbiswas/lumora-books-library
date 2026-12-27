import { ValidationError } from "@backend/lib/errors";
import { sanitizeString } from "@backend/validations/common";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function normalizeEmail(email) {
  return sanitizeString(email, { maxLength: 254 }).toLowerCase();
}

export function validateRegisterPayload(payload) {
  if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
    throw new ValidationError("Request body must be a JSON object");
  }

  const name = sanitizeString(payload.name, { maxLength: 120 });
  const email = normalizeEmail(payload.email);
  const password = typeof payload.password === "string" ? payload.password : "";

  if (name.length < 2) {
    throw new ValidationError("Name must be at least 2 characters");
  }
  if (!EMAIL_REGEX.test(email)) {
    throw new ValidationError("A valid email address is required");
  }
  if (password.length < 8 || password.length > 128) {
    throw new ValidationError("Password must be between 8 and 128 characters");
  }

  return { name, email, password };
}

export function validateLoginPayload(payload) {
  if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
    throw new ValidationError("Request body must be a JSON object");
  }

  const email = normalizeEmail(payload.email);
  const password = typeof payload.password === "string" ? payload.password : "";

  if (!EMAIL_REGEX.test(email) || !password) {
    throw new ValidationError("Valid email and password are required");
  }

  return { email, password };
}

const ALLOWED_PROFILE_FIELDS = new Set([
  "name",
  "handle",
  "bio",
  "avatar",
  "readingGoal",
  "favoriteGenre",
  "preferredFormat",
]);

export function validateProfileUpdatePayload(payload) {
  if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
    throw new ValidationError("Request body must be a JSON object");
  }

  if ("role" in payload || "passwordHash" in payload || "password" in payload || "_id" in payload) {
    throw new ValidationError("Attempted to modify restricted account fields");
  }

  const updates = {};
  for (const key of Object.keys(payload)) {
    if (!ALLOWED_PROFILE_FIELDS.has(key)) continue;

    if (key === "name") {
      const val = sanitizeString(payload.name, { maxLength: 120 });
      if (val.length < 2) {
        throw new ValidationError("Name must be at least 2 characters");
      }
      updates.name = val;
    } else if (key === "handle") {
      updates.handle = sanitizeString(payload.handle, { maxLength: 60 });
    } else if (key === "bio") {
      updates.bio = sanitizeString(payload.bio, { maxLength: 500 });
    } else if (key === "avatar") {
      const val = sanitizeString(payload.avatar, { maxLength: 1000 });
      if (val && !/^https?:\/\//i.test(val) && !val.startsWith("/")) {
        throw new ValidationError("Avatar must be a valid HTTP(S) URL or local path");
      }
      updates.avatar = val;
    } else if (key === "readingGoal") {
      const goal = Number(payload.readingGoal);
      if (!Number.isInteger(goal) || goal < 1 || goal > 500) {
        throw new ValidationError("Reading goal must be an integer between 1 and 500");
      }
      updates.readingGoal = goal;
    } else if (key === "favoriteGenre") {
      updates.favoriteGenre = sanitizeString(payload.favoriteGenre, { maxLength: 80 });
    } else if (key === "preferredFormat") {
      updates.preferredFormat = sanitizeString(payload.preferredFormat, { maxLength: 80 });
    }
  }

  if (Object.keys(updates).length === 0) {
    throw new ValidationError("No valid profile fields provided for update");
  }

  return updates;
}
