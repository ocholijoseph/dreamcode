const fs = require('fs');
const path = require('path');

// Request logging middleware
const requestLogger = (req, res, next) => {
  const startTime = Date.now();
  const requestId = generateRequestId();
  
  // Add request ID to request object
  req.requestId = requestId;
  
  // Log request
  const requestLog = {
    requestId: requestId,
    timestamp: new Date().toISOString(),
    method: req.method,
    url: req.url,
    ip: req.ip || req.connection.remoteAddress,
    userAgent: req.get('User-Agent') || '',
    contentLength: req.get('Content-Length') || 0,
    contentType: req.get('Content-Type') || '',
    referer: req.get('Referer') || '',
    query: req.query,
    body: sanitizeLogData(req.body)
  };
  
  // Log to console in development
  if (process.env.NODE_ENV === 'development') {
    console.log(`[${requestId}] ${req.method} ${req.url} - ${req.ip}`);
  }
  
  // Log to file
  logToFile('requests', requestLog);
  
  // Override res.end to log response
  const originalEnd = res.end;
  res.end = function(chunk, encoding) {
    const duration = Date.now() - startTime;
    
    const responseLog = {
      requestId: requestId,
      timestamp: new Date().toISOString(),
      statusCode: res.statusCode,
      duration: duration,
      contentLength: res.get('Content-Length') || 0,
      contentType: res.get('Content-Type') || ''
    };
    
    // Log to console in development
    if (process.env.NODE_ENV === 'development') {
      console.log(`[${requestId}] ${res.statusCode} - ${duration}ms`);
    }
    
    // Log to file
    logToFile('responses', responseLog);
    
    // Call original end method
    originalEnd.call(this, chunk, encoding);
  };
  
  next();
};

// Error logging middleware
const errorLogger = (err, req, res, next) => {
  const errorLog = {
    requestId: req.requestId || 'unknown',
    timestamp: new Date().toISOString(),
    method: req.method,
    url: req.url,
    ip: req.ip || req.connection.remoteAddress,
    userAgent: req.get('User-Agent') || '',
    error: {
      name: err.name,
      message: err.message,
      stack: err.stack
    }
  };
  
  // Log to console
  console.error('Error:', errorLog);
  
  // Log to file
  logToFile('errors', errorLog);
  
  next(err);
};

// Performance logging middleware
const performanceLogger = (req, res, next) => {
  const startTime = process.hrtime();
  
  res.on('finish', () => {
    const [seconds, nanoseconds] = process.hrtime(startTime);
    const duration = seconds * 1000 + nanoseconds / 1000000; // Convert to milliseconds
    
    const performanceLog = {
      requestId: req.requestId || 'unknown',
      timestamp: new Date().toISOString(),
      method: req.method,
      url: req.url,
      duration: duration,
      statusCode: res.statusCode,
      memoryUsage: process.memoryUsage()
    };
    
    // Log slow requests
    if (duration > 1000) { // More than 1 second
      console.warn(`Slow request detected: ${req.method} ${req.url} - ${duration}ms`);
      logToFile('performance', performanceLog);
    }
  });
  
  next();
};

// API usage logging
const apiUsageLogger = (req, res, next) => {
  // Only log API endpoints
  if (!req.path.startsWith('/api/')) {
    return next();
  }
  
  const apiLog = {
    requestId: req.requestId || 'unknown',
    timestamp: new Date().toISOString(),
    endpoint: req.path,
    method: req.method,
    ip: req.ip || req.connection.remoteAddress,
    userAgent: req.get('User-Agent') || '',
    statusCode: res.statusCode
  };
  
  res.on('finish', () => {
    apiLog.statusCode = res.statusCode;
    logToFile('api-usage', apiLog);
  });
  
  next();
};

// Security event logging
const securityLogger = (req, res, next) => {
  // Only check for suspicious patterns in POST requests with body
  if (req.method === 'POST' && req.body) {
    const suspiciousPatterns = [
      /<script/i,
      /javascript:/i,
      /on\w+=/i,
      /eval\(/i,
      /expression\(/i,
      /union.*select/i,
      /drop.*table/i,
      /insert.*into/i
    ];
    
    const requestString = JSON.stringify(req.body).toLowerCase();
    
    for (const pattern of suspiciousPatterns) {
      if (pattern.test(requestString)) {
        const securityLog = {
          requestId: req.requestId || 'unknown',
          timestamp: new Date().toISOString(),
          method: req.method,
          url: req.url,
          ip: req.ip || req.connection.remoteAddress,
          userAgent: req.get('User-Agent') || '',
          suspiciousPattern: pattern.toString(),
          requestBody: sanitizeLogData(req.body)
        };
        
        console.warn('Security event detected:', securityLog);
        logToFile('security', securityLog);
        break;
      }
    }
  }
  
  next();
};

// Log to file function
function logToFile(logType, data) {
  try {
    const logsDir = path.join(__dirname, '../../logs');
    const logFile = path.join(logsDir, `${logType}.log`);
    
    // Ensure logs directory exists
    if (!fs.existsSync(logsDir)) {
      fs.mkdirSync(logsDir, { recursive: true });
    }
    
    // Append to log file
    const logLine = JSON.stringify(data) + '\n';
    fs.appendFileSync(logFile, logLine);
  } catch (error) {
    console.error('Failed to write to log file:', error.message);
  }
}

// Generate unique request ID
function generateRequestId() {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

// Sanitize data for logging (remove sensitive information)
function sanitizeLogData(data) {
  if (typeof data !== 'object' || data === null) {
    return data;
  }
  
  if (Array.isArray(data)) {
    return data.map(sanitizeLogData);
  }
  
  const sanitized = {};
  const sensitiveFields = ['password', 'token', 'secret', 'key', 'auth'];
  
  for (const [key, value] of Object.entries(data)) {
    const lowerKey = key.toLowerCase();
    
    if (sensitiveFields.some(field => lowerKey.includes(field))) {
      sanitized[key] = '[REDACTED]';
    } else if (typeof value === 'string' && value.length > 1000) {
      sanitized[key] = value.substring(0, 1000) + '...[TRUNCATED]';
    } else {
      sanitized[key] = sanitizeLogData(value);
    }
  }
  
  return sanitized;
}

// Log rotation function
function rotateLogs() {
  const logsDir = path.join(__dirname, '../../logs');
  const logTypes = ['requests', 'responses', 'errors', 'performance', 'api-usage', 'security'];
  
  logTypes.forEach(logType => {
    const logFile = path.join(logsDir, `${logType}.log`);
    
    if (fs.existsSync(logFile)) {
      const stats = fs.statSync(logFile);
      const fileSizeInMB = stats.size / (1024 * 1024);
      
      // Rotate if file is larger than 10MB
      if (fileSizeInMB > 10) {
        const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
        const rotatedFile = path.join(logsDir, `${logType}-${timestamp}.log`);
        
        fs.renameSync(logFile, rotatedFile);
        console.log(`Log rotated: ${logType}.log -> ${logType}-${timestamp}.log`);
      }
    }
  });
}

// Set up log rotation (daily)
setInterval(rotateLogs, 24 * 60 * 60 * 1000); // 24 hours

// Export all logging middleware
module.exports = {
  requestLogger,
  errorLogger,
  performanceLogger,
  apiUsageLogger,
  securityLogger,
  logToFile,
  generateRequestId,
  sanitizeLogData,
  rotateLogs
};
