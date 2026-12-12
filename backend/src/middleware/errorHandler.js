'use strict';

function errorHandler(error, req, res, next) {
  if (res.headersSent) {
    return next(error);
  }

  let status = Number(error.status || error.statusCode) || 500;
  let message = error.message || 'An unexpected server error occurred.';
  let errors;

  if (error.code === 11000) {
    status = 409;
    message = 'An account with this email already exists.';
  } else if (error.name === 'ValidationError') {
    status = 400;
    message = 'Please check the submitted account details.';
    errors = Object.values(error.errors).map(item => ({ path: item.path, msg: item.message }));
  } else if (error.type === 'entity.too.large') {
    status = 413;
    message = 'Request body must be 1 MB or smaller.';
  } else if (error instanceof SyntaxError && error.status === 400 && 'body' in error) {
    status = 400;
    message = 'Request body must contain valid JSON.';
  } else if (status >= 500) {
    console.error('API error:', error);
    message = 'An unexpected server error occurred.';
  }

  const response = { success: false, message };
  if (errors) {
    response.errors = errors;
  } else if (Array.isArray(error.errors)) {
    response.errors = error.errors;
  }

  return res.status(status).json(response);
}

module.exports = errorHandler;
