import { sendError } from "../utils/ApiResponse.js";

const errorHandler = (error, req, res, next) => {
  if (res.headersSent) return next(error);

  const statusCode = error.statusCode || 500;
  const message = error.message || "Internal server error";

  if (statusCode >= 500) {
    console.error(error);
  }

  return sendError(res, {
    statusCode,
    message,
    error,
  });
};

export default errorHandler;
