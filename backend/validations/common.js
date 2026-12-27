import { ValidationError } from "@backend/lib/errors";

export function sanitizeString(value, { maxLength = 500 } = {}) {
  if (typeof value !== "string") return "";
  return value.trim().slice(0, maxLength);
}

export function validatePagination(searchParams) {
  const rawPage = Number(searchParams.get("page") || 1);
  const rawLimit = Number(searchParams.get("limit") || 12);

  if (!Number.isFinite(rawPage) || rawPage < 1) {
    throw new ValidationError("Page must be a positive integer");
  }
  if (!Number.isFinite(rawLimit) || rawLimit < 1 || rawLimit > 50) {
    throw new ValidationError("Limit must be between 1 and 50");
  }

  return {
    page: Math.floor(rawPage),
    limit: Math.floor(rawLimit),
  };
}

export function validateBookIdentifier(id) {
  const cleaned = sanitizeString(id, { maxLength: 120 });
  if (!cleaned || !/^[a-zA-Z0-9_-]+$/.test(cleaned)) {
    throw new ValidationError("Invalid book identifier");
  }
  return cleaned;
}

export function assertRequiredFields(payload, fields) {
  if (!payload || typeof payload !== "object") {
    throw new ValidationError("Request body must be a JSON object");
  }
  for (const field of fields) {
    const val = payload[field];
    if (val === undefined || val === null || (typeof val === "string" && val.trim() === "")) {
      throw new ValidationError(`Missing required field: ${field}`);
    }
  }
}
