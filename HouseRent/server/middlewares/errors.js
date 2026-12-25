// An error with an HTTP status that is safe to show to the client.
export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

export function notFound(req, _res, next) {
  next(new HttpError(404, `Route not found: ${req.method} ${req.originalUrl}`));
}

// Express recognises an error handler by its four parameters.
// eslint-disable-next-line no-unused-vars
export function errorHandler(err, _req, res, _next) {
  let status = err.status ?? 500;
  let message = err.message;

  if (err.name === "ValidationError") {
    status = 400;
    message = Object.values(err.errors).map((e) => (e.name === "CastError" ? `Invalid value for ${e.path}` : e.message)).join(". ");
  } else if (err.name === "CastError") {
    status = 400;
    message = `Invalid value for ${err.path}`;
  } else if (err.name === "MulterError") {
    status = 400;
    message = err.code === "LIMIT_FILE_SIZE" ? "Each image must be 3 MB or smaller" : err.message;
  } else if (err.code === 11000) {
    status = 409;
    message = err.keyPattern?.email ? "This email is already registered" : "You already have a pending request for this property";
  }

  if (status >= 500) {
    console.error(err);
    message = "Something went wrong on the server";
  }
  res.status(status).json({ message });
}
