const emailService = require('../../services/emailService');
const EmailNotification = require('../../models/EmailNotification');

// Mock nodemailer
jest.mock('nodemailer', () => ({
  createTransporter: jest.fn(() => ({
    sendMail: jest.fn()
  }))
}));

describe('Email Service Unit Tests', () => {
  beforeEach(() => {
    // Reset environment variables
    process.env.EMAIL_USER = 'test@example.com';
    process.env.EMAIL_PASS = 'test-password';
    process.env.ADMIN_EMAIL = 'admin@example.com';
    
    // Clear all mocks
    jest.clearAllMocks();
  });

  afterEach(() => {
    // Clean up environment variables
    delete process.env.EMAIL_USER;
    delete process.env.EMAIL_PASS;
    delete process.env.ADMIN_EMAIL;
  });

  describe('Service Initialization', () => {
    it('should initialize with valid configuration', () => {
      const status = emailService.getStatus();
      
      expect(status).toHaveProperty('configured');
      expect(status).toHaveProperty('adminEmail');
      expect(status).toHaveProperty('transporter');
    });

    it('should handle missing email configuration', () => {
      delete process.env.EMAIL_USER;
      delete process.env.EMAIL_PASS;
      
      // Reinitialize service
      const newEmailService = require('../../services/emailService');
      const status = newEmailService.getStatus();
      
      expect(status.configured).toBe(false);
    });
  });

  describe('Configuration Validation', () => {
    it('should validate correct configuration', () => {
      const validation = emailService.validateConfiguration();
      
      expect(validation.isValid).toBe(true);
      expect(validation.errors).toHaveLength(0);
    });

    it('should detect missing EMAIL_USER', () => {
      delete process.env.EMAIL_USER;
      
      const validation = emailService.validateConfiguration();
      
      expect(validation.isValid).toBe(false);
      expect(validation.errors).toContain('EMAIL_USER environment variable is required');
    });

    it('should detect missing EMAIL_PASS', () => {
      delete process.env.EMAIL_PASS;
      
      const validation = emailService.validateConfiguration();
      
      expect(validation.isValid).toBe(false);
      expect(validation.errors).toContain('EMAIL_PASS environment variable is required');
    });

    it('should detect missing ADMIN_EMAIL', () => {
      delete process.env.ADMIN_EMAIL;
      
      const validation = emailService.validateConfiguration();
      
      expect(validation.isValid).toBe(false);
      expect(validation.errors).toContain('ADMIN_EMAIL environment variable is required');
    });

    it('should detect invalid email format', () => {
      process.env.EMAIL_USER = 'invalid-email';
      
      const validation = emailService.validateConfiguration();
      
      expect(validation.isValid).toBe(false);
      expect(validation.errors).toContain('EMAIL_USER must be a valid email address');
    });
  });

  describe('Email Notification Creation', () => {
    it('should create contact notification', () => {
      const contactSubmission = {
        id: 'test-id',
        name: 'John Doe',
        email: 'john.doe@example.com',
        course: 'coding-bootcamp',
        message: 'Test message',
        submittedAt: new Date().toISOString(),
        ipAddress: '127.0.0.1',
        userAgent: 'test-agent',
        getCourseDisplayName: () => 'Coding Bootcamp'
      };

      const notification = EmailNotification.createContactNotification(
        contactSubmission,
        'admin@example.com'
      );

      expect(notification.type).toBe(EmailNotification.TYPES.CONTACT);
      expect(notification.recipient).toBe('admin@example.com');
      expect(notification.subject).toContain('New Contact Form Submission');
      expect(notification.body).toContain('John Doe');
      expect(notification.body).toContain('john.doe@example.com');
      expect(notification.body).toContain('Coding Bootcamp');
    });

    it('should create enrollment notification', () => {
      const enrollmentApplication = {
        id: 'test-id',
        name: 'Jane Smith',
        email: 'jane.smith@example.com',
        phone: '+1234567890',
        course: 'ai-development',
        experience: 'beginner',
        goals: 'Learn AI development',
        source: 'google',
        newsletterOptIn: true,
        submittedAt: new Date().toISOString(),
        ipAddress: '127.0.0.1',
        userAgent: 'test-agent',
        getCourseDisplayName: () => 'AI Development',
        getExperienceDisplayName: () => 'Beginner (No experience)',
        getSourceDisplayName: () => 'Google Search',
        getPriorityScore: () => 3
      };

      const notification = EmailNotification.createEnrollmentNotification(
        enrollmentApplication,
        'admin@example.com'
      );

      expect(notification.type).toBe(EmailNotification.TYPES.ENROLLMENT);
      expect(notification.recipient).toBe('admin@example.com');
      expect(notification.subject).toContain('New Enrollment Application');
      expect(notification.body).toContain('Jane Smith');
      expect(notification.body).toContain('jane.smith@example.com');
      expect(notification.body).toContain('AI Development');
    });
  });

  describe('Email Sending', () => {
    it('should send email notification successfully', async () => {
      const mockSendMail = jest.fn().mockResolvedValue({ messageId: 'test-message-id' });
      const nodemailer = require('nodemailer');
      nodemailer.createTransporter.mockReturnValue({
        sendMail: mockSendMail
      });

      const notification = new EmailNotification({
        type: EmailNotification.TYPES.CONTACT,
        recipient: 'admin@example.com',
        subject: 'Test Subject',
        body: 'Test Body',
        submissionId: 'test-submission-id'
      });

      const result = await emailService.sendNotification(notification);

      expect(result.success).toBe(true);
      expect(result.messageId).toBe('test-message-id');
      expect(notification.status).toBe(EmailNotification.STATUS.SENT);
      expect(notification.sentAt).toBeDefined();
    });

    it('should handle email sending failure', async () => {
      const mockSendMail = jest.fn().mockRejectedValue(new Error('SMTP Error'));
      const nodemailer = require('nodemailer');
      nodemailer.createTransporter.mockReturnValue({
        sendMail: mockSendMail
      });

      const notification = new EmailNotification({
        type: EmailNotification.TYPES.CONTACT,
        recipient: 'admin@example.com',
        subject: 'Test Subject',
        body: 'Test Body',
        submissionId: 'test-submission-id'
      });

      const result = await emailService.sendNotification(notification);

      expect(result.success).toBe(false);
      expect(result.error).toBe('SMTP Error');
      expect(notification.status).toBe(EmailNotification.STATUS.FAILED);
      expect(notification.errorMessage).toBe('SMTP Error');
      expect(notification.retryCount).toBe(1);
    });

    it('should handle unconfigured email service', async () => {
      // Mock unconfigured service
      const unconfiguredService = {
        isConfigured: false,
        sendNotification: emailService.sendNotification
      };

      const notification = new EmailNotification({
        type: EmailNotification.TYPES.CONTACT,
        recipient: 'admin@example.com',
        subject: 'Test Subject',
        body: 'Test Body',
        submissionId: 'test-submission-id'
      });

      await expect(unconfiguredService.sendNotification(notification))
        .rejects.toThrow('Email service not configured');
    });
  });

  describe('Notification Retry Logic', () => {
    it('should retry failed notification', async () => {
      const mockSendMail = jest.fn()
        .mockRejectedValueOnce(new Error('Temporary Error'))
        .mockResolvedValueOnce({ messageId: 'retry-message-id' });
      
      const nodemailer = require('nodemailer');
      nodemailer.createTransporter.mockReturnValue({
        sendMail: mockSendMail
      });

      const notification = new EmailNotification({
        type: EmailNotification.TYPES.CONTACT,
        recipient: 'admin@example.com',
        subject: 'Test Subject',
        body: 'Test Body',
        submissionId: 'test-submission-id'
      });

      // First attempt fails
      await emailService.sendNotification(notification);
      expect(notification.status).toBe(EmailNotification.STATUS.FAILED);
      expect(notification.canRetry()).toBe(true);

      // Retry succeeds
      const retryResult = await emailService.retryNotification(notification);
      expect(retryResult.success).toBe(true);
      expect(notification.status).toBe(EmailNotification.STATUS.SENT);
    });

    it('should not retry notification that cannot be retried', async () => {
      const notification = new EmailNotification({
        type: EmailNotification.TYPES.CONTACT,
        recipient: 'admin@example.com',
        subject: 'Test Subject',
        body: 'Test Body',
        submissionId: 'test-submission-id'
      });

      // Set retry count to max
      notification.retryCount = notification.maxRetries;
      notification.status = EmailNotification.STATUS.FAILED;

      await expect(emailService.retryNotification(notification))
        .rejects.toThrow('Notification cannot be retried');
    });
  });

  describe('Service Statistics', () => {
    it('should get email statistics', () => {
      const stats = emailService.getStatistics();
      
      expect(stats).toHaveProperty('configured');
      expect(stats).toHaveProperty('adminEmail');
      expect(stats).toHaveProperty('service');
      expect(stats).toHaveProperty('lastChecked');
    });
  });

  describe('Error Handling', () => {
    it('should handle email service errors', () => {
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation();
      
      const error = new Error('Test error');
      emailService.handleError(error, 'test context');
      
      expect(consoleSpy).toHaveBeenCalledWith(
        'Email service error (test context):',
        'Test error'
      );
      
      consoleSpy.mockRestore();
    });
  });

  describe('Cleanup', () => {
    it('should cleanup email service resources', async () => {
      const mockClose = jest.fn();
      const nodemailer = require('nodemailer');
      nodemailer.createTransporter.mockReturnValue({
        close: mockClose
      });

      await emailService.cleanup();
      
      expect(mockClose).toHaveBeenCalled();
    });
  });
});
