const { v4: uuidv4 } = require('uuid');

class ContactSubmission {
  constructor(data) {
    this.id = uuidv4();
    this.name = data.name;
    this.email = data.email;
    this.phone = data.phone || '';
    this.course = data.course;
    this.message = data.message || '';
    this.submittedAt = new Date().toISOString();
    this.ipAddress = data.ipAddress || '';
    this.userAgent = data.userAgent || '';
    this.status = 'submitted';
  }

  // Validation rules
  static validate(data) {
    const errors = [];

    // Name validation
    if (!data.name || typeof data.name !== 'string') {
      errors.push('Name is required');
    } else if (data.name.length < 2 || data.name.length > 100) {
      errors.push('Name must be between 2 and 100 characters');
    } else if (!/^[a-zA-Z0-9\s]+$/.test(data.name)) {
      errors.push('Name contains invalid characters');
    }

    // Email validation
    if (!data.email || typeof data.email !== 'string') {
      errors.push('Email is required');
    } else if (data.email.length < 5 || data.email.length > 254) {
      errors.push('Email must be between 5 and 254 characters');
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
      errors.push('Invalid email format');
    }

    // Phone validation (optional)
    if (data.phone && typeof data.phone === 'string') {
      if (data.phone.length < 10 || data.phone.length > 20) {
        errors.push('Phone number must be between 10 and 20 characters');
      } else if (!/^[\+]?[0-9\s\-\(\)]+$/.test(data.phone)) {
        errors.push('Invalid phone number format');
      }
    }

    // Course validation
    const validCourses = ['coding-bootcamp', 'ai-development', 'computer-essentials'];
    if (!data.course || typeof data.course !== 'string') {
      errors.push('Course is required');
    } else if (!validCourses.includes(data.course)) {
      errors.push('Invalid course selection');
    }

    // Message validation (optional)
    if (data.message && typeof data.message === 'string' && data.message.length > 1000) {
      errors.push('Message must be less than 1000 characters');
    }

    return errors;
  }

  // Create instance from validated data
  static create(data) {
    const errors = this.validate(data);
    if (errors.length > 0) {
      throw new Error(`Validation failed: ${errors.join(', ')}`);
    }

    return new ContactSubmission(data);
  }

  // Convert to JSON for logging
  toJSON() {
    return {
      id: this.id,
      name: this.name,
      email: this.email,
      course: this.course,
      message: this.message,
      submittedAt: this.submittedAt,
      ipAddress: this.ipAddress,
      userAgent: this.userAgent,
      status: this.status
    };
  }

  // Update status
  updateStatus(newStatus) {
    const validStatuses = ['submitted', 'processed', 'archived'];
    if (!validStatuses.includes(newStatus)) {
      throw new Error(`Invalid status: ${newStatus}`);
    }
    this.status = newStatus;
  }

  // Get course display name
  getCourseDisplayName() {
    const courseNames = {
      'coding-bootcamp': 'Coding Bootcamp',
      'ai-development': 'AI Development',
      'computer-essentials': 'Computer Essentials'
    };
    return courseNames[this.course] || this.course;
  }

  // Check if submission is recent (within last 24 hours)
  isRecent() {
    const submittedTime = new Date(this.submittedAt);
    const now = new Date();
    const hoursDiff = (now - submittedTime) / (1000 * 60 * 60);
    return hoursDiff < 24;
  }
}

module.exports = ContactSubmission;
