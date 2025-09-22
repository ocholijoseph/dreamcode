const { v4: uuidv4 } = require('uuid');

class EnrollmentApplication {
  constructor(data) {
    this.id = uuidv4();
    this.name = data.name;
    this.email = data.email;
    this.phone = data.phone;
    this.course = data.course;
    this.experience = data.experience || 'beginner';
    this.goals = data.goals || '';
    this.source = data.source || 'other';
    this.termsAccepted = data.terms === 'true' || data.terms === true;
    this.newsletterOptIn = data.newsletter === 'true' || data.newsletter === true;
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

    // Phone validation
    if (!data.phone || typeof data.phone !== 'string') {
      errors.push('Phone is required');
    } else if (!/^[\+]?[1-9][\d]{0,15}$/.test(data.phone.replace(/\s/g, ''))) {
      errors.push('Invalid phone format');
    }

    // Course validation
    const validCourses = ['coding-bootcamp', 'ai-development', 'computer-essentials'];
    if (!data.course || typeof data.course !== 'string') {
      errors.push('Course is required');
    } else if (!validCourses.includes(data.course)) {
      errors.push('Invalid course selection');
    }

    // Experience validation (optional)
    if (data.experience) {
      const validExperiences = ['beginner', 'some', 'intermediate', 'advanced'];
      if (!validExperiences.includes(data.experience)) {
        errors.push('Invalid experience level');
      }
    }

    // Goals validation (optional)
    if (data.goals && typeof data.goals === 'string' && data.goals.length > 2000) {
      errors.push('Goals must be less than 2000 characters');
    }

    // Source validation (optional)
    if (data.source) {
      const validSources = ['google', 'social', 'referral', 'advertisement', 'other'];
      if (!validSources.includes(data.source)) {
        errors.push('Invalid source selection');
      }
    }

    // Terms validation
    if (!data.terms || (data.terms !== 'true' && data.terms !== true)) {
      errors.push('Terms and conditions must be accepted');
    }

    return errors;
  }

  // Create instance from validated data
  static create(data) {
    const errors = this.validate(data);
    if (errors.length > 0) {
      throw new Error(`Validation failed: ${errors.join(', ')}`);
    }

    return new EnrollmentApplication(data);
  }

  // Convert to JSON for logging
  toJSON() {
    return {
      id: this.id,
      name: this.name,
      email: this.email,
      phone: this.phone,
      course: this.course,
      experience: this.experience,
      goals: this.goals,
      source: this.source,
      termsAccepted: this.termsAccepted,
      newsletterOptIn: this.newsletterOptIn,
      submittedAt: this.submittedAt,
      ipAddress: this.ipAddress,
      userAgent: this.userAgent,
      status: this.status
    };
  }

  // Update status
  updateStatus(newStatus) {
    const validStatuses = ['submitted', 'reviewed', 'accepted', 'rejected', 'enrolled', 'archived'];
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

  // Get experience display name
  getExperienceDisplayName() {
    const experienceNames = {
      'beginner': 'Beginner (No experience)',
      'some': 'Some experience',
      'intermediate': 'Intermediate',
      'advanced': 'Advanced'
    };
    return experienceNames[this.experience] || this.experience;
  }

  // Get source display name
  getSourceDisplayName() {
    const sourceNames = {
      'google': 'Google Search',
      'social': 'Social Media',
      'referral': 'Friend/Family Referral',
      'advertisement': 'Advertisement',
      'other': 'Other'
    };
    return sourceNames[this.source] || this.source;
  }

  // Check if application is recent (within last 24 hours)
  isRecent() {
    const submittedTime = new Date(this.submittedAt);
    const now = new Date();
    const hoursDiff = (now - submittedTime) / (1000 * 60 * 60);
    return hoursDiff < 24;
  }

  // Check if application can be updated (only if status is submitted or reviewed)
  canBeUpdated() {
    return ['submitted', 'reviewed'].includes(this.status);
  }

  // Get priority score based on experience and goals
  getPriorityScore() {
    let score = 0;
    
    // Experience scoring
    const experienceScores = {
      'beginner': 1,
      'some': 2,
      'intermediate': 3,
      'advanced': 4
    };
    score += experienceScores[this.experience] || 0;
    
    // Goals scoring (if goals are provided and detailed)
    if (this.goals && this.goals.length > 50) {
      score += 2;
    } else if (this.goals && this.goals.length > 20) {
      score += 1;
    }
    
    // Recent submission bonus
    if (this.isRecent()) {
      score += 1;
    }
    
    return score;
  }
}

module.exports = EnrollmentApplication;
