import { ValidationError } from "@backend/lib/errors";
import { validateBookIdentifier } from "@backend/validations/common";

const FORBIDDEN_CART_FIELDS = new Set([
  "userId",
  "_id",
  "price",
  "unitPrice",
  "subtotal",
  "total",
]);

function assertNoForbiddenCartFields(payload) {
  for (const key of Object.keys(payload)) {
    if (FORBIDDEN_CART_FIELDS.has(key)) {
      throw new ValidationError(`Unsupported field in cart payload: ${key}`);
    }
  }
}

export function validateCartQuantity(rawQuantity, { defaultValue } = {}) {
  if (rawQuantity === undefined && defaultValue !== undefined) {
    return defaultValue;
  }

  if (
    typeof rawQuantity !== "number" ||
    !Number.isInteger(rawQuantity) ||
    rawQuantity < 1 ||
    rawQuantity > 99
  ) {
    throw new ValidationError("Quantity must be an integer between 1 and 99.");
  }

  return rawQuantity;
}

export function validateCartAddPayload(payload) {
  if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
    throw new ValidationError("Request body must be a JSON object.");
  }

  assertNoForbiddenCartFields(payload);

  const rawId = payload.bookId ?? payload.identifier;
  const bookId = validateBookIdentifier(rawId);
  const quantity = validateCartQuantity(payload.quantity, { defaultValue: 1 });

  return { bookId, quantity };
}

export function validateCartUpdatePayload(payload) {
  if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
    throw new ValidationError("Request body must be a JSON object.");
  }

  assertNoForbiddenCartFields(payload);

  if ("bookId" in payload || "identifier" in payload) {
    throw new ValidationError("Book identifier cannot be modified on a cart item.");
  }

  const quantity = validateCartQuantity(payload.quantity);
  return { quantity };
}
