const validationService = require('../services/validationService');

// Contact form validation middleware
const validateContactForm = (req, res, next) => {
  try {
    const validation = validationService.validateAndSanitizeContactForm(req.body);
    
    if (!validation.isValid) {
      // Create a more specific error message
      let errorMessage = 'Validation failed';
      if (validation.errors && validation.errors.length > 0) {
        // Use the first error message as the main error
        errorMessage = validation.errors[0];
      }
      
      return res.status(400).json({
        error: errorMessage,
        details: validation.errors
      });
    }

    // Add sanitized data to request
    req.sanitizedData = validationService.sanitizeInput(req.body);
    next();
  } catch (error) {
    console.error('Contact form validation error:', error.message);
    return res.status(500).json({
      error: 'Internal server error during validation'
    });
  }
};

// Enrollment form validation middleware
const validateEnrollmentForm = (req, res, next) => {
  try {
    const validation = validationService.validateAndSanitizeEnrollmentForm(req.body);
    
    if (!validation.isValid) {
      // Create a more specific error message
      let errorMessage = 'Validation failed';
      if (validation.errors && validation.errors.length > 0) {
        // Use the first error message as the main error
        errorMessage = validation.errors[0];
      }
      
      return res.status(400).json({
        error: errorMessage,
        details: validation.errors
      });
    }

    // Add sanitized data to request
    req.sanitizedData = validationService.sanitizeInput(req.body);
    next();
  } catch (error) {
    console.error('Enrollment form validation error:', error.message);
    return res.status(500).json({
      error: 'Internal server error during validation'
    });
  }
};

// Generic validation middleware
const validateForm = (formType) => {
  return (req, res, next) => {
    try {
      let validation;
      
      if (formType === 'contact') {
        validation = validationService.validateAndSanitizeContactForm(req.body);
      } else if (formType === 'enrollment') {
        validation = validationService.validateAndSanitizeEnrollmentForm(req.body);
      } else {
        return res.status(400).json({
          error: 'Invalid form type'
        });
      }
      
      if (!validation.isValid) {
        return res.status(400).json({
          error: 'Validation failed',
          details: validation.errors
        });
      }

      // Add sanitized data to request
      req.sanitizedData = validationService.sanitizeInput(req.body);
      next();
    } catch (error) {
      console.error(`${formType} form validation error:`, error.message);
      return res.status(500).json({
        error: 'Internal server error during validation'
      });
    }
  };
};

// Field-specific validation middleware
const validateField = (fieldName, formType) => {
  return (req, res, next) => {
    try {
      const value = req.body[fieldName];
      const summary = validationService.getFieldValidationSummary(fieldName, value, formType);
      
      if (!summary.valid) {
        return res.status(400).json({
          error: `Validation failed for field: ${fieldName}`,
          details: [summary.error]
        });
      }
      
      next();
    } catch (error) {
      console.error(`Field validation error for ${fieldName}:`, error.message);
      return res.status(500).json({
        error: 'Internal server error during field validation'
      });
    }
  };
};

// Rate limiting validation (basic implementation)
const validateRateLimit = (maxRequests = 10, windowMs = 60000) => {
  const requests = new Map();
  
  return (req, res, next) => {
    const clientId = req.ip || req.connection.remoteAddress;
    const now = Date.now();
    const windowStart = now - windowMs;
    
    // Clean up old requests
    if (requests.has(clientId)) {
      const clientRequests = requests.get(clientId);
      const recentRequests = clientRequests.filter(timestamp => timestamp > windowStart);
      requests.set(clientId, recentRequests);
    }
    
    // Check rate limit
    const clientRequests = requests.get(clientId) || [];
    if (clientRequests.length >= maxRequests) {
      return res.status(429).json({
        error: 'Too many requests',
        details: [`Rate limit exceeded: ${maxRequests} requests per ${windowMs / 1000} seconds`]
      });
    }
    
    // Add current request
    clientRequests.push(now);
    requests.set(clientId, clientRequests);
    
    next();
  };
};

// Content type validation
const validateContentType = (expectedType = 'application/x-www-form-urlencoded') => {
  return (req, res, next) => {
    const contentType = req.get('Content-Type');
    
    if (!contentType || !contentType.includes(expectedType)) {
      return res.status(400).json({
        error: 'Invalid content type',
        details: [`Expected: ${expectedType}, Received: ${contentType || 'none'}`]
      });
    }
    
    next();
  };
};

// Request size validation
const validateRequestSize = (maxSize = 1024 * 1024) => { // 1MB default
  return (req, res, next) => {
    const contentLength = parseInt(req.get('Content-Length') || '0');
    
    if (contentLength > maxSize) {
      return res.status(413).json({
        error: 'Request too large',
        details: [`Maximum size: ${maxSize} bytes, Received: ${contentLength} bytes`]
      });
    }
    
    next();
  };
};

// Security headers validation
const validateSecurityHeaders = (req, res, next) => {
  // Check for basic security headers
  const userAgent = req.get('User-Agent');
  
  if (!userAgent || userAgent.length < 10) {
    return res.status(400).json({
      error: 'Invalid request',
      details: ['Missing or invalid User-Agent header']
    });
  }
  
  // Check for suspicious patterns
  const suspiciousPatterns = [
    /<script/i,
    /javascript:/i,
    /on\w+=/i,
    /eval\(/i,
    /expression\(/i
  ];
  
  const requestString = JSON.stringify(req.body).toLowerCase();
  
  for (const pattern of suspiciousPatterns) {
    if (pattern.test(requestString)) {
      return res.status(400).json({
        error: 'Suspicious request detected',
        details: ['Request contains potentially malicious content']
      });
    }
  }
  
  next();
};

// Validation error handler
const handleValidationError = (error, req, res, next) => {
  if (error.name === 'ValidationError') {
    return res.status(400).json({
      error: 'Validation error',
      details: [error.message]
    });
  }
  
  next(error);
};

// Export all validation middleware
module.exports = {
  validateContactForm,
  validateEnrollmentForm,
  validateForm,
  validateField,
  validateRateLimit,
  validateContentType,
  validateRequestSize,
  validateSecurityHeaders,
  handleValidationError
};
