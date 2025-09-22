class FormValidation {
  constructor(fieldName, validationType, errorMessage, isValid = false) {
    this.fieldName = fieldName;
    this.validationType = validationType;
    this.errorMessage = errorMessage;
    this.isValid = isValid;
    this.appliedAt = new Date().toISOString();
  }

  // Validation types
  static VALIDATION_TYPES = {
    REQUIRED: 'required',
    EMAIL: 'email',
    PHONE: 'phone',
    LENGTH: 'length',
    FORMAT: 'format',
    CUSTOM: 'custom'
  };

  // Common validation rules
  static validateRequired(value, fieldName) {
    if (!value || (typeof value === 'string' && value.trim() === '')) {
      return new FormValidation(
        fieldName,
        FormValidation.VALIDATION_TYPES.REQUIRED,
        `${fieldName} is required`,
        false
      );
    }
    return new FormValidation(
      fieldName,
      FormValidation.VALIDATION_TYPES.REQUIRED,
      `${fieldName} is valid`,
      true
    );
  }

  static validateEmail(email, fieldName = 'email') {
    if (!email || typeof email !== 'string') {
      return new FormValidation(
        fieldName,
        FormValidation.VALIDATION_TYPES.EMAIL,
        `${fieldName} is required`,
        false
      );
    }

    if (email.length < 5 || email.length > 254) {
      return new FormValidation(
        fieldName,
        FormValidation.VALIDATION_TYPES.LENGTH,
        `${fieldName} must be between 5 and 254 characters`,
        false
      );
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return new FormValidation(
        fieldName,
        FormValidation.VALIDATION_TYPES.EMAIL,
        `Invalid ${fieldName} format`,
        false
      );
    }

    return new FormValidation(
      fieldName,
      FormValidation.VALIDATION_TYPES.EMAIL,
      `${fieldName} is valid`,
      true
    );
  }

  static validatePhone(phone, fieldName = 'phone') {
    if (!phone || typeof phone !== 'string') {
      return new FormValidation(
        fieldName,
        FormValidation.VALIDATION_TYPES.PHONE,
        `${fieldName} is required`,
        false
      );
    }

    const phoneRegex = /^[\+]?[1-9][\d]{0,15}$/;
    const cleanPhone = phone.replace(/\s/g, '');
    
    if (!phoneRegex.test(cleanPhone)) {
      return new FormValidation(
        fieldName,
        FormValidation.VALIDATION_TYPES.PHONE,
        `Invalid ${fieldName} format`,
        false
      );
    }

    return new FormValidation(
      fieldName,
      FormValidation.VALIDATION_TYPES.PHONE,
      `${fieldName} is valid`,
      true
    );
  }

  static validateLength(value, fieldName, minLength, maxLength) {
    if (!value || typeof value !== 'string') {
      return new FormValidation(
        fieldName,
        FormValidation.VALIDATION_TYPES.LENGTH,
        `${fieldName} is required`,
        false
      );
    }

    if (value.length < minLength) {
      return new FormValidation(
        fieldName,
        FormValidation.VALIDATION_TYPES.LENGTH,
        `${fieldName} must be at least ${minLength} characters`,
        false
      );
    }

    if (value.length > maxLength) {
      return new FormValidation(
        fieldName,
        FormValidation.VALIDATION_TYPES.LENGTH,
        `${fieldName} must be less than ${maxLength} characters`,
        false
      );
    }

    return new FormValidation(
      fieldName,
      FormValidation.VALIDATION_TYPES.LENGTH,
      `${fieldName} length is valid`,
      true
    );
  }

  static validateFormat(value, fieldName, pattern, errorMessage) {
    if (!value || typeof value !== 'string') {
      return new FormValidation(
        fieldName,
        FormValidation.VALIDATION_TYPES.FORMAT,
        `${fieldName} is required`,
        false
      );
    }

    if (!pattern.test(value)) {
      return new FormValidation(
        fieldName,
        FormValidation.VALIDATION_TYPES.FORMAT,
        errorMessage || `${fieldName} format is invalid`,
        false
      );
    }

    return new FormValidation(
      fieldName,
      FormValidation.VALIDATION_TYPES.FORMAT,
      `${fieldName} format is valid`,
      true
    );
  }

  static validateCustom(value, fieldName, validator, errorMessage) {
    try {
      const isValid = validator(value);
      return new FormValidation(
        fieldName,
        FormValidation.VALIDATION_TYPES.CUSTOM,
        isValid ? `${fieldName} is valid` : errorMessage,
        isValid
      );
    } catch (error) {
      return new FormValidation(
        fieldName,
        FormValidation.VALIDATION_TYPES.CUSTOM,
        `Validation error for ${fieldName}: ${error.message}`,
        false
      );
    }
  }

  // Validate course selection
  static validateCourse(course, fieldName = 'course') {
    const validCourses = ['coding-bootcamp', 'ai-development', 'computer-essentials'];
    
    if (!course || typeof course !== 'string') {
      return new FormValidation(
        fieldName,
        FormValidation.VALIDATION_TYPES.REQUIRED,
        `${fieldName} is required`,
        false
      );
    }

    if (!validCourses.includes(course)) {
      return new FormValidation(
        fieldName,
        FormValidation.VALIDATION_TYPES.CUSTOM,
        `Invalid ${fieldName} selection`,
        false
      );
    }

    return new FormValidation(
      fieldName,
      FormValidation.VALIDATION_TYPES.CUSTOM,
      `${fieldName} is valid`,
      true
    );
  }

  // Validate experience level
  static validateExperience(experience, fieldName = 'experience') {
    const validExperiences = ['beginner', 'some', 'intermediate', 'advanced'];
    
    if (!experience) {
      return new FormValidation(
        fieldName,
        FormValidation.VALIDATION_TYPES.CUSTOM,
        `${fieldName} is valid (optional)`,
        true
      );
    }

    if (!validExperiences.includes(experience)) {
      return new FormValidation(
        fieldName,
        FormValidation.VALIDATION_TYPES.CUSTOM,
        `Invalid ${fieldName} level`,
        false
      );
    }

    return new FormValidation(
      fieldName,
      FormValidation.VALIDATION_TYPES.CUSTOM,
      `${fieldName} is valid`,
      true
    );
  }

  // Validate source selection
  static validateSource(source, fieldName = 'source') {
    const validSources = ['google', 'social', 'referral', 'advertisement', 'other'];
    
    if (!source) {
      return new FormValidation(
        fieldName,
        FormValidation.VALIDATION_TYPES.CUSTOM,
        `${fieldName} is valid (optional)`,
        true
      );
    }

    if (!validSources.includes(source)) {
      return new FormValidation(
        fieldName,
        FormValidation.VALIDATION_TYPES.CUSTOM,
        `Invalid ${fieldName} selection`,
        false
      );
    }

    return new FormValidation(
      fieldName,
      FormValidation.VALIDATION_TYPES.CUSTOM,
      `${fieldName} is valid`,
      true
    );
  }

  // Validate terms acceptance
  static validateTerms(terms, fieldName = 'terms') {
    if (!terms || (terms !== 'true' && terms !== true)) {
      return new FormValidation(
        fieldName,
        FormValidation.VALIDATION_TYPES.REQUIRED,
        `${fieldName} must be accepted`,
        false
      );
    }

    return new FormValidation(
      fieldName,
      FormValidation.VALIDATION_TYPES.REQUIRED,
      `${fieldName} is accepted`,
      true
    );
  }

  // Convert to JSON
  toJSON() {
    return {
      fieldName: this.fieldName,
      validationType: this.validationType,
      errorMessage: this.errorMessage,
      isValid: this.isValid,
      appliedAt: this.appliedAt
    };
  }

  // Get validation summary
  getSummary() {
    return {
      field: this.fieldName,
      type: this.validationType,
      valid: this.isValid,
      message: this.errorMessage
    };
  }
}

module.exports = FormValidation;
