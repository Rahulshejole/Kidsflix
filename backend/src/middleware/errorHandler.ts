import type { ErrorRequestHandler } from "express";

export class APIError extends Error {
  constructor(readonly status: number, message: string) {
    super(message);
  }
}

export const errorHandler: ErrorRequestHandler = (error, _req, res, next) => {
  if (res.headersSent) {
    next(error);
    return;
  }

  if (error instanceof APIError) {
    res.status(error.status).json({ error: error.message });
    return;
  }

  if (error?.type === "entity.parse.failed" || error?.type === "entity.too.large") {
    const status = error.type === "entity.too.large" ? 413 : 400;
    res.status(status).json({ error: status === 413 ? "Request body too large" : "Invalid JSON" });
    return;
  }

  console.error("Unexpected API error");
  res.status(500).json({ error: "Internal server error" });
};
