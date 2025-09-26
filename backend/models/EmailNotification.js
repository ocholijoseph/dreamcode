const { v4: uuidv4 } = require('uuid');

class EmailNotification {
  constructor(data) {
    this.id = uuidv4();
    this.type = data.type; // 'contact' or 'enrollment'
    this.recipient = data.recipient;
    this.subject = data.subject;
    this.body = data.body;
    this.submissionId = data.submissionId;
    this.sentAt = null;
    this.status = 'pending';
    this.retryCount = 0;
    this.maxRetries = 3;
    this.errorMessage = null;
  }

  // Notification types
  static TYPES = {
    CONTACT: 'contact',
    ENROLLMENT: 'enrollment'
  };

  // Status types
  static STATUS = {
    PENDING: 'pending',
    SENT: 'sent',
    FAILED: 'failed',
    RETRY: 'retry'
  };

  // Create contact notification
  static createContactNotification(submission, adminEmail) {
    const subject = `New Contact Form Submission - ${submission.getCourseDisplayName()}`;
    const body = `
      <h2>New Contact Form Submission</h2>
      <p><strong>Name:</strong> ${submission.name}</p>
      <p><strong>Email:</strong> ${submission.email}</p>
      <p><strong>Phone:</strong> ${submission.phone || 'Not provided'}</p>
      <p><strong>Course Interest:</strong> ${submission.getCourseDisplayName()}</p>
      <p><strong>Message:</strong> ${submission.message || 'No message provided'}</p>
      <p><strong>Submitted:</strong> ${new Date(submission.submittedAt).toLocaleString()}</p>
      <p><strong>IP Address:</strong> ${submission.ipAddress}</p>
    `;

    return new EmailNotification({
      type: EmailNotification.TYPES.CONTACT,
      recipient: adminEmail,
      subject: subject,
      body: body,
      submissionId: submission.id
    });
  }

  // Create enrollment notification
  static createEnrollmentNotification(application, adminEmail) {
    const subject = `New Enrollment Application - ${application.getCourseDisplayName()}`;
    const body = `
      <h2>New Enrollment Application</h2>
      <p><strong>Name:</strong> ${application.name}</p>
      <p><strong>Email:</strong> ${application.email}</p>
      <p><strong>Phone:</strong> ${application.phone}</p>
      <p><strong>Course:</strong> ${application.getCourseDisplayName()}</p>
      <p><strong>Experience:</strong> ${application.getExperienceDisplayName()}</p>
      <p><strong>Goals:</strong> ${application.goals || 'Not provided'}</p>
      <p><strong>Source:</strong> ${application.getSourceDisplayName()}</p>
      <p><strong>Newsletter:</strong> ${application.newsletterOptIn ? 'Yes' : 'No'}</p>
      <p><strong>Submitted:</strong> ${new Date(application.submittedAt).toLocaleString()}</p>
      <p><strong>IP Address:</strong> ${application.ipAddress}</p>
      <p><strong>Priority Score:</strong> ${application.getPriorityScore()}</p>
    `;

    return new EmailNotification({
      type: EmailNotification.TYPES.ENROLLMENT,
      recipient: adminEmail,
      subject: subject,
      body: body,
      submissionId: application.id
    });
  }

  // Validate notification data
  static validate(data) {
    const errors = [];

    if (!data.type || !Object.values(EmailNotification.TYPES).includes(data.type)) {
      errors.push('Invalid notification type');
    }

    if (!data.recipient || typeof data.recipient !== 'string') {
      errors.push('Recipient email is required');
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.recipient)) {
      errors.push('Invalid recipient email format');
    }

    if (!data.subject || typeof data.subject !== 'string') {
      errors.push('Subject is required');
    }

    if (!data.body || typeof data.body !== 'string') {
      errors.push('Body is required');
    }

    if (!data.submissionId || typeof data.submissionId !== 'string') {
      errors.push('Submission ID is required');
    }

    return errors;
  }

  // Create instance from validated data
  static create(data) {
    const errors = this.validate(data);
    if (errors.length > 0) {
      throw new Error(`Validation failed: ${errors.join(', ')}`);
    }

    return new EmailNotification(data);
  }

  // Mark as sent
  markAsSent() {
    this.status = EmailNotification.STATUS.SENT;
    this.sentAt = new Date().toISOString();
    this.errorMessage = null;
  }

  // Mark as failed
  markAsFailed(errorMessage) {
    this.status = EmailNotification.STATUS.FAILED;
    this.errorMessage = errorMessage;
    this.retryCount++;
  }

  // Mark for retry
  markForRetry() {
    if (this.retryCount < this.maxRetries) {
      this.status = EmailNotification.STATUS.RETRY;
      this.errorMessage = null;
    } else {
      this.status = EmailNotification.STATUS.FAILED;
    }
  }

  // Check if notification can be retried
  canRetry() {
    return this.retryCount < this.maxRetries && this.status === EmailNotification.STATUS.FAILED;
  }

  // Check if notification is pending
  isPending() {
    return this.status === EmailNotification.STATUS.PENDING;
  }

  // Check if notification was sent successfully
  isSent() {
    return this.status === EmailNotification.STATUS.SENT;
  }

  // Check if notification failed permanently
  isFailed() {
    return this.status === EmailNotification.STATUS.FAILED && this.retryCount >= this.maxRetries;
  }

  // Get notification priority (enrollment notifications have higher priority)
  getPriority() {
    return this.type === EmailNotification.TYPES.ENROLLMENT ? 'high' : 'normal';
  }

  // Get retry delay in milliseconds (exponential backoff)
  getRetryDelay() {
    const baseDelay = 1000; // 1 second
    return baseDelay * Math.pow(2, this.retryCount);
  }

  // Convert to JSON for logging
  toJSON() {
    return {
      id: this.id,
      type: this.type,
      recipient: this.recipient,
      subject: this.subject,
      body: this.body,
      submissionId: this.submissionId,
      sentAt: this.sentAt,
      status: this.status,
      retryCount: this.retryCount,
      maxRetries: this.maxRetries,
      errorMessage: this.errorMessage
    };
  }

  // Get notification summary
  getSummary() {
    return {
      id: this.id,
      type: this.type,
      recipient: this.recipient,
      subject: this.subject,
      status: this.status,
      retryCount: this.retryCount,
      sentAt: this.sentAt,
      errorMessage: this.errorMessage
    };
  }

  // Get email data for sending
  getEmailData() {
    return {
      to: this.recipient,
      subject: this.subject,
      body: this.body
    };
  }
}

module.exports = EmailNotification;
