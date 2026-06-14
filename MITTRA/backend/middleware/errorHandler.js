/**
 * Centralized error handling middleware.
 * Catches all errors passed via next(error) and sends a consistent JSON response.
 * Must be registered AFTER all routes in server.js.
 */

// Handle 404 - Route not found
const notFound = (req, res, next) => {
  const error = new Error(`Not Found — ${req.originalUrl}`);
  res.status(404);
  next(error);
};

// Handle all errors
const errorHandler = (err, req, res, next) => {
  // Default to 500 if statusCode is still 200 (unexpected error), and respect err.statusCode
  const statusCode = err.statusCode || (res.statusCode === 200 ? 500 : res.statusCode);

  res.status(statusCode).json({
    message: err.message,
    // Only show stack trace in development
    stack: process.env.NODE_ENV === "production" ? undefined : err.stack,
  });
};

module.exports = { notFound, errorHandler };
