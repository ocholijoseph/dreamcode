// Error handling middleware for Express.js

// Custom error class
class AppError extends Error {
  constructor(message, statusCode, isOperational = true) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = isOperational;
    this.status = `${statusCode}`.startsWith('4') ? 'fail' : 'error';
    
    Error.captureStackTrace(this, this.constructor);
  }
}

// Global error handler
const globalErrorHandler = (err, req, res, next) => {
  let error = { ...err };
  error.message = err.message;

  // Log error
  console.error('Error:', {
    message: err.message,
    stack: err.stack,
    url: req.url,
    method: req.method,
    ip: req.ip,
    userAgent: req.get('User-Agent'),
    timestamp: new Date().toISOString()
  });

  // Mongoose bad ObjectId
  if (err.name === 'CastError') {
    const message = 'Resource not found';
    error = new AppError(message, 404);
  }

  // Mongoose duplicate key
  if (err.code === 11000) {
    const message = 'Duplicate field value entered';
    error = new AppError(message, 400);
  }

  // Mongoose validation error
  if (err.name === 'ValidationError') {
    const message = Object.values(err.errors).map(val => val.message).join(', ');
    error = new AppError(message, 400);
  }

  // JWT errors
  if (err.name === 'JsonWebTokenError') {
    const message = 'Invalid token';
    error = new AppError(message, 401);
  }

  if (err.name === 'TokenExpiredError') {
    const message = 'Token expired';
    error = new AppError(message, 401);
  }

  // Send error response
  sendErrorResponse(error, req, res);
};

// Send error response
const sendErrorResponse = (err, req, res) => {
  // Operational, trusted error: send message to client
  if (err.isOperational) {
    res.status(err.statusCode).json({
      success: false,
      error: err.message,
      ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
    });
  } else {
    // Programming or other unknown error: don't leak error details
    console.error('ERROR 💥', err);
    
    res.status(500).json({
      success: false,
      error: 'Something went wrong!',
      ...(process.env.NODE_ENV === 'development' && { 
        message: err.message,
        stack: err.stack 
      })
    });
  }
};

// Handle unhandled promise rejections
const handleUnhandledRejection = (err) => {
  console.error('UNHANDLED REJECTION! 💥 Shutting down...');
  console.error(err.name, err.message);
  
  // Close server & exit process
  process.exit(1);
};

// Handle uncaught exceptions
const handleUncaughtException = (err) => {
  console.error('UNCAUGHT EXCEPTION! 💥 Shutting down...');
  console.error(err.name, err.message);
  console.error(err.stack);
  
  // Close server & exit process
  process.exit(1);
};

// Async error wrapper
const catchAsync = (fn) => {
  return (req, res, next) => {
    fn(req, res, next).catch(next);
  };
};

// 404 handler
const notFound = (req, res, next) => {
  const error = new AppError(`Not found - ${req.originalUrl}`, 404);
  next(error);
};

// Validation error handler
const handleValidationError = (error, req, res, next) => {
  if (error.name === 'ValidationError') {
    return res.status(400).json({
      success: false,
      error: 'Validation failed',
      details: [error.message]
    });
  }
  
  next(error);
};

// Rate limit error handler
const handleRateLimitError = (req, res) => {
  res.status(429).json({
    success: false,
    error: 'Too many requests',
    details: ['Rate limit exceeded. Please try again later.']
  });
};

// Database connection error handler
const handleDatabaseError = (error, req, res, next) => {
  if (error.code === 'ECONNREFUSED' || error.code === 'ENOTFOUND') {
    return res.status(503).json({
      success: false,
      error: 'Service temporarily unavailable',
      details: ['Database connection failed']
    });
  }
  
  next(error);
};

// Email service error handler
const handleEmailError = (error, req, res, next) => {
  if (error.message.includes('email') || error.message.includes('smtp')) {
    return res.status(503).json({
      success: false,
      error: 'Email service temporarily unavailable',
      details: ['Failed to send notification email']
    });
  }
  
  next(error);
};

// File system error handler
const handleFileSystemError = (error, req, res, next) => {
  if (error.code === 'ENOENT' || error.code === 'EACCES') {
    return res.status(500).json({
      success: false,
      error: 'File system error',
      details: ['Failed to access required files']
    });
  }
  
  next(error);
};

// Security error handler
const handleSecurityError = (error, req, res, next) => {
  if (error.message.includes('suspicious') || error.message.includes('malicious')) {
    return res.status(400).json({
      success: false,
      error: 'Security violation detected',
      details: ['Request blocked for security reasons']
    });
  }
  
  next(error);
};

// Error logging middleware
const logError = (error, req, res, next) => {
  const errorLog = {
    timestamp: new Date().toISOString(),
    method: req.method,
    url: req.url,
    ip: req.ip,
    userAgent: req.get('User-Agent'),
    error: {
      name: error.name,
      message: error.message,
      stack: error.stack
    }
  };
  
  console.error('Error Log:', JSON.stringify(errorLog, null, 2));
  next(error);
};

// Development error handler
const sendErrorDev = (err, req, res) => {
  res.status(err.statusCode).json({
    success: false,
    error: err.message,
    stack: err.stack,
    error: err
  });
};

// Production error handler
const sendErrorProd = (err, req, res) => {
  // Operational, trusted error: send message to client
  if (err.isOperational) {
    res.status(err.statusCode).json({
      success: false,
      error: err.message
    });
  } else {
    // Programming or other unknown error: don't leak error details
    console.error('ERROR 💥', err);
    
    res.status(500).json({
      success: false,
      error: 'Something went wrong!'
    });
  }
};

// Set up error handling
const setupErrorHandling = () => {
  // Handle unhandled promise rejections
  process.on('unhandledRejection', handleUnhandledRejection);
  
  // Handle uncaught exceptions
  process.on('uncaughtException', handleUncaughtException);
};

// Export all error handling utilities
module.exports = {
  AppError,
  globalErrorHandler,
  handleUnhandledRejection,
  handleUncaughtException,
  catchAsync,
  notFound,
  handleValidationError,
  handleRateLimitError,
  handleDatabaseError,
  handleEmailError,
  handleFileSystemError,
  handleSecurityError,
  logError,
  sendErrorDev,
  sendErrorProd,
  setupErrorHandling
};
