const nodemailer = require('nodemailer');
const EmailNotification = require('../models/EmailNotification');

class EmailService {
  constructor() {
    this.transporter = null;
    this.isConfigured = false;
    this.adminEmail = process.env.ADMIN_EMAIL || 'admin@dreamcodeacademy.com';
    this.initializeTransporter();
  }

  // Initialize email transporter
  initializeTransporter() {
    try {
      const emailUser = process.env.EMAIL_USER;
      const emailPass = process.env.EMAIL_PASS;

      if (!emailUser || !emailPass) {
        console.warn('Email service not configured: Missing EMAIL_USER or EMAIL_PASS');
        return;
      }

      // Determine email provider based on domain
      const domain = emailUser.split('@')[1];
      let transportConfig;

      if (domain === 'gmail.com') {
        transportConfig = {
          service: 'gmail',
          auth: { user: emailUser, pass: emailPass }
        };
      } else if (domain === 'outlook.com' || domain === 'hotmail.com') {
        transportConfig = {
          service: 'outlook',
          auth: { user: emailUser, pass: emailPass }
        };
      } else if (domain === 'ocholi.com') {
        // Specific configuration for ocholi.com mail server
        transportConfig = {
          host: 'ocholi.com',
          port: 465,
          secure: true, // SSL/TLS
          auth: { user: emailUser, pass: emailPass },
          tls: { rejectUnauthorized: false }
        };
      } else {
        // For other custom domains, try common SMTP settings
        console.warn(`Custom domain ${domain} detected. Email may not work without proper SMTP configuration.`);
        transportConfig = {
          host: `mail.${domain}`,
          port: 587,
          secure: false,
          auth: { user: emailUser, pass: emailPass },
          tls: { rejectUnauthorized: false }
        };
      }

      this.transporter = nodemailer.createTransport(transportConfig);

      this.isConfigured = true;
      console.log('Email service initialized successfully');
    } catch (error) {
      console.error('Failed to initialize email service:', error.message);
      this.isConfigured = false;
    }
  }

  // Send email notification
  async sendNotification(notification) {
    if (!this.isConfigured) {
      throw new Error('Email service not configured');
    }

    if (!(notification instanceof EmailNotification)) {
      throw new Error('Invalid notification object');
    }

    try {
      const emailData = notification.getEmailData();
      
      const result = await this.transporter.sendMail({
        from: `"Dream Code Academy" <${process.env.EMAIL_USER}>`,
        to: emailData.to,
        subject: emailData.subject,
        html: emailData.body
      });

      notification.markAsSent();
      console.log(`Email sent successfully: ${result.messageId}`);
      
      return {
        success: true,
        messageId: result.messageId,
        notification: notification.getSummary()
      };
    } catch (error) {
      notification.markAsFailed(error.message);
      console.error('Failed to send email:', error.message);
      
      return {
        success: false,
        error: error.message,
        notification: notification.getSummary()
      };
    }
  }

  // Send contact form notification
  async sendContactNotification(contactSubmission) {
    const notification = EmailNotification.createContactNotification(
      contactSubmission,
      this.adminEmail
    );

    return await this.sendNotification(notification);
  }

  // Send enrollment notification
  async sendEnrollmentNotification(enrollmentApplication) {
    const notification = EmailNotification.createEnrollmentNotification(
      enrollmentApplication,
      this.adminEmail
    );

    return await this.sendNotification(notification);
  }

  // Send test email
  async sendTestEmail(to = this.adminEmail) {
    if (!this.isConfigured) {
      throw new Error('Email service not configured');
    }

    const testNotification = new EmailNotification({
      type: EmailNotification.TYPES.CONTACT,
      recipient: to,
      subject: 'Dream Code Academy - Email Service Test',
      body: `
        <h2>Email Service Test</h2>
        <p>This is a test email from the Dream Code Academy email service.</p>
        <p><strong>Sent at:</strong> ${new Date().toLocaleString()}</p>
        <p><strong>Service Status:</strong> Operational</p>
      `,
      submissionId: 'test-' + Date.now()
    });

    return await this.sendNotification(testNotification);
  }

  // Retry failed notification
  async retryNotification(notification) {
    if (!notification.canRetry()) {
      throw new Error('Notification cannot be retried');
    }

    notification.markForRetry();
    
    // Wait for retry delay (exponential backoff)
    const delay = notification.getRetryDelay();
    await new Promise(resolve => setTimeout(resolve, delay));

    return await this.sendNotification(notification);
  }

  // Get service status
  getStatus() {
    return {
      configured: this.isConfigured,
      adminEmail: this.adminEmail,
      transporter: this.transporter ? 'initialized' : 'not initialized'
    };
  }

  // Validate email configuration
  validateConfiguration() {
    const errors = [];

    if (!process.env.EMAIL_USER) {
      errors.push('EMAIL_USER environment variable is required');
    }

    if (!process.env.EMAIL_PASS) {
      errors.push('EMAIL_PASS environment variable is required');
    }

    if (!process.env.ADMIN_EMAIL) {
      errors.push('ADMIN_EMAIL environment variable is required');
    }

    if (process.env.EMAIL_USER && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(process.env.EMAIL_USER)) {
      errors.push('EMAIL_USER must be a valid email address');
    }

    if (process.env.ADMIN_EMAIL && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(process.env.ADMIN_EMAIL)) {
      errors.push('ADMIN_EMAIL must be a valid email address');
    }

    return {
      isValid: errors.length === 0,
      errors: errors
    };
  }

  // Get email statistics
  getStatistics() {
    return {
      configured: this.isConfigured,
      adminEmail: this.adminEmail,
      service: 'gmail',
      lastChecked: new Date().toISOString()
    };
  }

  // Handle email service errors
  handleError(error, context = '') {
    console.error(`Email service error${context ? ` (${context})` : ''}:`, error.message);
    
    // Log error for monitoring
    const errorLog = {
      timestamp: new Date().toISOString(),
      service: 'email',
      context: context,
      error: error.message,
      stack: error.stack
    };

    // In a production environment, you might want to send this to a logging service
    console.error('Error log:', JSON.stringify(errorLog, null, 2));
  }

  // Cleanup resources
  async cleanup() {
    if (this.transporter) {
      this.transporter.close();
      this.transporter = null;
    }
    this.isConfigured = false;
    console.log('Email service cleaned up');
  }
}

// Create singleton instance
const emailService = new EmailService();

module.exports = emailService;
