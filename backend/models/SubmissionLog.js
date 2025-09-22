const { v4: uuidv4 } = require('uuid');

class SubmissionLog {
  constructor(data) {
    this.id = uuidv4();
    this.submissionType = data.submissionType; // 'contact' or 'enrollment'
    this.submissionId = data.submissionId;
    this.data = data.data; // Complete submission data
    this.loggedAt = new Date().toISOString();
    this.processed = false;
    this.archived = false;
    this.retentionDate = this.calculateRetentionDate();
  }

  // Submission types
  static TYPES = {
    CONTACT: 'contact',
    ENROLLMENT: 'enrollment'
  };

  // Retention periods in days
  static RETENTION_PERIODS = {
    ACTIVE: 90,    // Active logs for 90 days
    ARCHIVED: 365, // Archived logs for 1 year
    DELETED: 730   // Deleted after 2 years
  };

  // Create log entry from submission
  static createFromSubmission(submission, submissionType) {
    if (!submission || !submissionType) {
      throw new Error('Submission and submission type are required');
    }

    if (!Object.values(SubmissionLog.TYPES).includes(submissionType)) {
      throw new Error('Invalid submission type');
    }

    return new SubmissionLog({
      submissionType: submissionType,
      submissionId: submission.id,
      data: submission.toJSON()
    });
  }

  // Calculate retention date based on submission type
  calculateRetentionDate() {
    const now = new Date();
    const retentionDays = SubmissionLog.RETENTION_PERIODS.ACTIVE;
    const retentionDate = new Date(now.getTime() + (retentionDays * 24 * 60 * 60 * 1000));
    return retentionDate.toISOString();
  }

  // Mark as processed
  markAsProcessed() {
    this.processed = true;
  }

  // Mark as archived
  markAsArchived() {
    this.archived = true;
    // Update retention date for archived logs
    const now = new Date();
    const retentionDays = SubmissionLog.RETENTION_PERIODS.ARCHIVED;
    this.retentionDate = new Date(now.getTime() + (retentionDays * 24 * 60 * 60 * 1000)).toISOString();
  }

  // Check if log should be archived
  shouldBeArchived() {
    if (this.archived) return false;
    
    const now = new Date();
    const loggedDate = new Date(this.loggedAt);
    const daysSinceLogged = (now - loggedDate) / (1000 * 60 * 60 * 24);
    
    return daysSinceLogged >= SubmissionLog.RETENTION_PERIODS.ACTIVE;
  }

  // Check if log should be deleted
  shouldBeDeleted() {
    const now = new Date();
    const retentionDate = new Date(this.retentionDate);
    
    return now > retentionDate;
  }

  // Check if log is recent (within last 24 hours)
  isRecent() {
    const now = new Date();
    const loggedDate = new Date(this.loggedAt);
    const hoursSinceLogged = (now - loggedDate) / (1000 * 60 * 60);
    
    return hoursSinceLogged < 24;
  }

  // Get submission data
  getSubmissionData() {
    return this.data;
  }

  // Get submission type display name
  getSubmissionTypeDisplayName() {
    const typeNames = {
      'contact': 'Contact Form',
      'enrollment': 'Enrollment Application'
    };
    return typeNames[this.submissionType] || this.submissionType;
  }

  // Get age in days
  getAgeInDays() {
    const now = new Date();
    const loggedDate = new Date(this.loggedAt);
    return Math.floor((now - loggedDate) / (1000 * 60 * 60 * 24));
  }

  // Get days until retention
  getDaysUntilRetention() {
    const now = new Date();
    const retentionDate = new Date(this.retentionDate);
    return Math.ceil((retentionDate - now) / (1000 * 60 * 60 * 24));
  }

  // Check if log is active (not archived and not expired)
  isActive() {
    return !this.archived && !this.shouldBeDeleted();
  }

  // Get log priority (recent logs have higher priority)
  getPriority() {
    if (this.isRecent()) return 'high';
    if (this.getAgeInDays() < 7) return 'medium';
    return 'low';
  }

  // Validate log data
  static validate(data) {
    const errors = [];

    if (!data.submissionType || !Object.values(SubmissionLog.TYPES).includes(data.submissionType)) {
      errors.push('Invalid submission type');
    }

    if (!data.submissionId || typeof data.submissionId !== 'string') {
      errors.push('Submission ID is required');
    }

    if (!data.data || typeof data.data !== 'object') {
      errors.push('Submission data is required');
    }

    return errors;
  }

  // Create instance from validated data
  static create(data) {
    const errors = this.validate(data);
    if (errors.length > 0) {
      throw new Error(`Validation failed: ${errors.join(', ')}`);
    }

    return new SubmissionLog(data);
  }

  // Convert to JSON for file logging
  toJSON() {
    return {
      id: this.id,
      submissionType: this.submissionType,
      submissionId: this.submissionId,
      data: this.data,
      loggedAt: this.loggedAt,
      processed: this.processed,
      archived: this.archived,
      retentionDate: this.retentionDate
    };
  }

  // Get log summary
  getSummary() {
    return {
      id: this.id,
      submissionType: this.submissionType,
      submissionId: this.submissionId,
      loggedAt: this.loggedAt,
      processed: this.processed,
      archived: this.archived,
      ageInDays: this.getAgeInDays(),
      priority: this.getPriority(),
      isActive: this.isActive()
    };
  }

  // Get searchable fields for log analysis
  getSearchableFields() {
    const searchable = {
      id: this.id,
      submissionType: this.submissionType,
      submissionId: this.submissionId,
      loggedAt: this.loggedAt,
      processed: this.processed,
      archived: this.archived
    };

    // Add submission-specific searchable fields
    if (this.data) {
      if (this.data.name) searchable.name = this.data.name;
      if (this.data.email) searchable.email = this.data.email;
      if (this.data.course) searchable.course = this.data.course;
      if (this.data.status) searchable.status = this.data.status;
    }

    return searchable;
  }
}

module.exports = SubmissionLog;
