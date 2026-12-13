/** Standard success response used by all ClinicFlow API endpoints. */
export const sendSuccess = (
  res,
  { message = "Request completed successfully", data = null, statusCode = 200, meta = undefined } = {}
) => {
  const payload = {
    success: true,
    message,
    data,
  };

  if (meta !== undefined) payload.meta = meta;

  return res.status(statusCode).json(payload);
};

/** Standard failure response used by controllers and middleware. */
export const sendError = (
  res,
  { message = "Something went wrong", statusCode = 500, error = undefined } = {}
) => {
  const payload = {
    success: false,
    message,
    data: null,
  };

  // Detailed errors are only included in development responses.
  if (error && process.env.NODE_ENV !== "production") {
    payload.error = error.message || String(error);
  }

  return res.status(statusCode).json(payload);
};
