import type { ContentfulStatusCode } from "hono/utils/http-status";

/**
 * An error that is safe to show to the client. Rendered as RFC 9457 problem details.
 * Anything else becomes a generic 500 and is only logged.
 */
export class AppError extends Error {
  constructor(
    readonly status: ContentfulStatusCode,
    readonly code: string,
    message: string,
    readonly details?: unknown,
  ) {
    super(message);
    this.name = "AppError";
  }

  static badRequest(message: string, details?: unknown) {
    return new AppError(400, "bad_request", message, details);
  }
  static unauthorized() {
    return new AppError(401, "unauthorized", "Missing or invalid token.");
  }
  static notFound(message = "Not found.") {
    return new AppError(404, "not_found", message);
  }
  static tooManyRequests() {
    return new AppError(429, "rate_limited", "Too many requests. Try again in a minute.");
  }
  static notImplemented(message: string) {
    return new AppError(501, "not_implemented", message);
  }
  static unavailable(message: string) {
    return new AppError(503, "unavailable", message);
  }
}

export interface Problem {
  type: string;
  title: string;
  status: number;
  code: string;
  detail?: string;
  requestId?: string;
  errors?: unknown;
}
