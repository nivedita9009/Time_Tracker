const AppError = require("../utils/appError");

function errorHandler(err, req, res, next) {
  if(err instanceof AppError) {
    return res.status(err.status).json({
      status: err.status,
      code: err.code,
      message: err.message
    });
  }

  console.error(err);
  return res.status(500).json({
    status: 500,
    code: 'INTERNAL_SERVER_ERROR',
    message: 'Unexpected server error',
  });
}

function notFound(req, res) {
  return res.status(404).json({
    status: 400,
    code: 'NOT_FOUND',
    message: 'Route not found',
  })
}

module.exports = {errorHandler, notFound};