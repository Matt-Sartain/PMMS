const notFound = (req, res, next) => {
  const error = new Error(`Not found - ${req.originalUrl}`);
  res.status(404);
  next(error);
};

const errorHandler = (err, req, res, next) => {
  let statusCode = res.statusCode === 200 ? 500 : res.statusCode;
  let message = err.message;

  // AWS SDK errors
  if (err.code) {
    switch (err.code) {
      case 'ResourceNotFoundException':
        statusCode = 404;
        message = 'Resource not found';
        break;
      case 'ConditionalCheckFailedException':
        statusCode = 409;
        message = 'Conflict - resource already exists or condition failed';
        break;
      case 'ValidationException':
        statusCode = 400;
        message = 'Invalid request parameters';
        break;
      case 'AccessDeniedException':
        statusCode = 403;
        message = 'Access denied';
        break;
      case 'ThrottlingException':
        statusCode = 429;
        message = 'Too many requests - rate limited';
        break;
      case 'InternalServerError':
        statusCode = 500;
        message = 'Internal server error';
        break;
    }
  }

  // JWT errors
  if (err.name === 'JsonWebTokenError') {
    statusCode = 401;
    message = 'Invalid token';
  } else if (err.name === 'TokenExpiredError') {
    statusCode = 401;
    message = 'Token expired';
  }

  // Validation errors
  if (err.name === 'ValidationError') {
    statusCode = 400;
    message = 'Validation error';
  }

  const response = {
    success: false,
    error: {
      message,
      status: statusCode,
      ...(process.env.NODE_ENV === 'development' && {
        stack: err.stack,
        details: err
      })
    }
  };

  // Log error in development
  if (process.env.NODE_ENV === 'development') {
    console.error('Error:', err);
  }

  res.status(statusCode).json(response);
};

module.exports = {
  notFound,
  errorHandler
};