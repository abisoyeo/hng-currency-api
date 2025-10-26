export default function errorHandler(error, req, res, next) {
  let statusCode = error.statusCode || 500;
  console.error(error.stack);

  if (error.code === "ECONNABORTED") {
    statusCode = 504;
    message = "External data source unavailable";
    details = "Could not fetch data from [API name]";
  } else if (error.response) {
    statusCode = error.response.status;
    message = error.response.data?.message || "External API error";
  }

  res.status(statusCode).json({
    // success: false,
    error: error.message || "Internal Server Error",
    details: error.details || null,
    ...(process.env.NODE_ENV === "development" && { stack: error.stack }),
  });
}
