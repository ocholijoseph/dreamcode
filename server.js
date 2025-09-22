require('dotenv').config(); // Load environment variables from .env file

const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Import our services and middleware
const emailService = require('./backend/services/emailService');
const validationService = require('./backend/services/validationService');
const loggingService = require('./backend/services/loggingService');
const { validateContactForm, validateEnrollmentForm, validateRateLimit, validateContentType, validateRequestSize, validateSecurityHeaders } = require('./backend/middleware/validation');
const { globalErrorHandler, notFound, catchAsync, setupErrorHandling } = require('./backend/middleware/errorHandler');
const { corsOptions, securityHeaders, rateLimitConfig, additionalSecurity, sanitizeRequest, securityAuditLog } = require('./backend/middleware/security');
const { requestLogger, errorLogger, performanceLogger, apiUsageLogger, securityLogger } = require('./backend/middleware/logging');
const cors = require('cors');
const rateLimit = require('express-rate-limit');

const app = express();
const PORT = process.env.PORT || 3000;

// Set up error handling
setupErrorHandling();

// Middleware
app.use(securityHeaders);
app.use(cors(corsOptions));
app.use(rateLimit(rateLimitConfig));
app.use(additionalSecurity);
app.use(sanitizeRequest);
app.use(requestLogger);
app.use(performanceLogger);
app.use(apiUsageLogger);
app.use(securityLogger);
app.use(securityAuditLog);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static('.'));

// Configure multer for file uploads (if needed)
const upload = multer({ dest: 'uploads/' });

// Contact form endpoint
app.post('/api/contact', 
    validateContentType('application/json'),
    validateContactForm,
    catchAsync(async (req, res) => {
        const data = req.sanitizedData;
        
        // Add client information
        data.ipAddress = req.ip || req.connection.remoteAddress;
        data.userAgent = req.get('User-Agent') || '';
        
        // Create contact submission
        const contactSubmission = validationService.createContactSubmission(data);
        
        // Send email notification (if configured)
        let emailResult = null;
        if (emailService.getStatus().configured) {
            emailResult = await emailService.sendContactNotification(contactSubmission);
        } else {
            console.log('Email service not configured, skipping email notification');
        }
        
        // Log submission
        const logEntry = await loggingService.logContactSubmission(contactSubmission);
        
        res.json({ 
            success: true, 
            message: 'Contact form submitted successfully',
            submissionId: contactSubmission.id
        });
    })
);

// Enrollment form endpoint
app.post('/api/enrollment', 
    validateContentType('application/json'),
    validateEnrollmentForm,
    catchAsync(async (req, res) => {
        const data = req.sanitizedData;
        
        // Add client information
        data.ipAddress = req.ip || req.connection.remoteAddress;
        data.userAgent = req.get('User-Agent') || '';
        
        // Create enrollment application
        const enrollmentApplication = validationService.createEnrollmentApplication(data);
        
        // Send email notification (if configured)
        let emailResult = null;
        if (emailService.getStatus().configured) {
            emailResult = await emailService.sendEnrollmentNotification(enrollmentApplication);
        } else {
            console.log('Email service not configured, skipping email notification');
        }
        
        // Log submission
        const logEntry = await loggingService.logEnrollmentApplication(enrollmentApplication);
        
        res.json({ 
            success: true, 
            message: 'Enrollment submitted successfully',
            applicationId: enrollmentApplication.id
        });
    })
);

// Health check endpoint
app.get('/api/health', (req, res) => {
    res.json({
        status: 'healthy',
        timestamp: new Date().toISOString(),
        services: {
            email: emailService.getStatus(),
            logging: loggingService.getStatus()
        }
    });
});

// Serve static files
app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

// 404 handler
app.use(notFound);

// Error logging middleware
app.use(errorLogger);

// Global error handler
app.use(globalErrorHandler);

// Create logs directory if it doesn't exist
if (!fs.existsSync('logs')) {
    fs.mkdirSync('logs');
}

// Start server only if not in test mode
if (process.env.NODE_ENV !== 'test') {
    app.listen(PORT, () => {
        console.log(`Dream Code Academy server running on port ${PORT}`);
        console.log(`Visit: http://localhost:${PORT}`);
        console.log(`Email service status:`, emailService.getStatus());
        console.log(`Logging service status:`, loggingService.getStatus());
    });
}

module.exports = app;
