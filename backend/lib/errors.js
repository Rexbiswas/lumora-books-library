import { NextResponse } from "next/server";

export class AppError extends Error {
  constructor(message, { status = 500, code = "INTERNAL_ERROR" } = {}) {
    super(message);
    this.name = "AppError";
    this.status = status;
    this.code = code;
  }
}

export class ValidationError extends AppError {
  constructor(message = "Invalid request parameters") {
    super(message, { status: 400, code: "VALIDATION_ERROR" });
  }
}

export class UnauthorizedError extends AppError {
  constructor(message = "Authentication required") {
    super(message, { status: 401, code: "UNAUTHORIZED" });
  }
}

export class ForbiddenError extends AppError {
  constructor(message = "Insufficient permissions") {
    super(message, { status: 403, code: "FORBIDDEN" });
  }
}

export class NotFoundError extends AppError {
  constructor(message = "Resource not found") {
    super(message, { status: 404, code: "NOT_FOUND" });
  }
}

export class ConflictError extends AppError {
  constructor(message = "Resource already exists") {
    super(message, { status: 409, code: "CONFLICT" });
  }
}

export class RateLimitError extends AppError {
  constructor(message = "Too many requests. Please try again later.") {
    super(message, { status: 429, code: "RATE_LIMIT_EXCEEDED" });
  }
}

export class DatabaseUnavailableError extends AppError {
  constructor(message = "Database service is currently unavailable") {
    super(message, { status: 503, code: "DATABASE_UNAVAILABLE" });
  }
}

export function apiSuccess(data = {}, message = "Request completed successfully", status = 200) {
  return NextResponse.json(
    {
      success: true,
      data,
      message,
    },
    { status }
  );
}

export function apiError(err) {
  if (err instanceof AppError) {
    return NextResponse.json(
      {
        success: false,
        error: {
          code: err.code,
          message: err.message,
        },
      },
      { status: err.status }
    );
  }

  // Never leak stack traces, database URIs, or internal error messages
  return NextResponse.json(
    {
      success: false,
      error: {
        code: "INTERNAL_ERROR",
        message: "An unexpected server error occurred",
      },
    },
    { status: 500 }
  );
}
