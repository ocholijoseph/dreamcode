const FormValidation = require('../models/FormValidation');
const ContactSubmission = require('../models/ContactSubmission');
const EnrollmentApplication = require('../models/EnrollmentApplication');

class ValidationService {
  constructor() {
    this.validationRules = this.initializeValidationRules();
  }

  // Initialize validation rules
  initializeValidationRules() {
    return {
      contact: {
        name: { required: true, minLength: 2, maxLength: 100, pattern: /^[a-zA-Z0-9\s]+$/ },
        email: { required: true, minLength: 5, maxLength: 254, pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/ },
        course: { required: true, allowedValues: ['coding-bootcamp', 'ai-development', 'computer-essentials'] },
        message: { required: false, maxLength: 1000 }
      },
      enrollment: {
        name: { required: true, minLength: 2, maxLength: 100, pattern: /^[a-zA-Z0-9\s]+$/ },
        email: { required: true, minLength: 5, maxLength: 254, pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/ },
        phone: { required: true, pattern: /^[\+]?[1-9][\d]{0,15}$/ },
        course: { required: true, allowedValues: ['coding-bootcamp', 'ai-development', 'computer-essentials'] },
        experience: { required: false, allowedValues: ['beginner', 'some', 'intermediate', 'advanced'] },
        goals: { required: false, maxLength: 2000 },
        source: { required: false, allowedValues: ['google', 'social', 'referral', 'advertisement', 'other'] },
        terms: { required: true, allowedValues: ['true', true] },
        newsletter: { required: false, allowedValues: ['true', 'false', true, false] }
      }
    };
  }

  // Validate contact form data
  validateContactForm(data) {
    const errors = [];
    const validations = [];

    // Validate each field
    for (const [fieldName, rules] of Object.entries(this.validationRules.contact)) {
      const value = data[fieldName];
      const validation = this.validateField(fieldName, value, rules);
      validations.push(validation);

      if (!validation.isValid) {
        errors.push(validation.errorMessage);
      }
    }

    return {
      isValid: errors.length === 0,
      errors: errors,
      validations: validations
    };
  }

  // Validate enrollment form data
  validateEnrollmentForm(data) {
    const errors = [];
    const validations = [];

    // Validate each field
    for (const [fieldName, rules] of Object.entries(this.validationRules.enrollment)) {
      const value = data[fieldName];
      const validation = this.validateField(fieldName, value, rules);
      validations.push(validation);

      if (!validation.isValid) {
        errors.push(validation.errorMessage);
      }
    }

    return {
      isValid: errors.length === 0,
      errors: errors,
      validations: validations
    };
  }

  // Validate individual field
  validateField(fieldName, value, rules) {
    // Required field validation
    if (rules.required && (!value || (typeof value === 'string' && value.trim() === ''))) {
      let errorMessage = `${fieldName} is required`;
      
      // Custom error messages for specific fields
      if (fieldName === 'terms') {
        errorMessage = 'terms must be accepted';
      }
      
      return new FormValidation(
        fieldName,
        FormValidation.VALIDATION_TYPES.REQUIRED,
        errorMessage,
        false
      );
    }

    // Skip validation for optional fields that are empty
    if (!rules.required && (!value || (typeof value === 'string' && value.trim() === ''))) {
      return new FormValidation(
        fieldName,
        FormValidation.VALIDATION_TYPES.REQUIRED,
        `${fieldName} is valid (optional)`,
        true
      );
    }

    // Length validation
    if (rules.minLength && value.length < rules.minLength) {
      return new FormValidation(
        fieldName,
        FormValidation.VALIDATION_TYPES.LENGTH,
        `${fieldName} must be at least ${rules.minLength} characters`,
        false
      );
    }

    if (rules.maxLength && value.length > rules.maxLength) {
      return new FormValidation(
        fieldName,
        FormValidation.VALIDATION_TYPES.LENGTH,
        `${fieldName} must be less than ${rules.maxLength} characters`,
        false
      );
    }

    // Pattern validation
    if (rules.pattern && !rules.pattern.test(value)) {
      return new FormValidation(
        fieldName,
        FormValidation.VALIDATION_TYPES.FORMAT,
        `Invalid ${fieldName} format`,
        false
      );
    }

    // Allowed values validation
    if (rules.allowedValues && !rules.allowedValues.includes(value)) {
      let errorMessage = `Invalid ${fieldName} selection`;
      
      // Custom error messages for specific fields
      if (fieldName === 'terms') {
        errorMessage = 'terms must be accepted';
      } else if (fieldName === 'experience') {
        errorMessage = 'Invalid experience level';
      }
      
      return new FormValidation(
        fieldName,
        FormValidation.VALIDATION_TYPES.CUSTOM,
        errorMessage,
        false
      );
    }

    // Field is valid
    return new FormValidation(
      fieldName,
      FormValidation.VALIDATION_TYPES.CUSTOM,
      `${fieldName} is valid`,
      true
    );
  }

  // Create validated contact submission
  createContactSubmission(data) {
    const validation = this.validateContactForm(data);
    
    if (!validation.isValid) {
      throw new Error(`Validation failed: ${validation.errors.join(', ')}`);
    }

    return ContactSubmission.create(data);
  }

  // Create validated enrollment application
  createEnrollmentApplication(data) {
    const validation = this.validateEnrollmentForm(data);
    
    if (!validation.isValid) {
      throw new Error(`Validation failed: ${validation.errors.join(', ')}`);
    }

    return EnrollmentApplication.create(data);
  }

  // Sanitize input data
  sanitizeInput(data) {
    const sanitized = {};

    for (const [key, value] of Object.entries(data)) {
      if (typeof value === 'string') {
        // Remove potentially dangerous characters and tags
        sanitized[key] = value
          .replace(/<script\b[^>]*>(.*?)<\/script>/gi, '$1') // Remove script tags but keep content
          .replace(/<[^>]*>/g, '') // Remove all other HTML tags
          .replace(/javascript:/gi, '') // Remove javascript: protocol
          .replace(/on\w+=/gi, ''); // Remove event handlers (don't trim to preserve spaces)
      } else if (typeof value === 'object' && value !== null) {
        // Handle nested objects recursively
        sanitized[key] = this.sanitizeInput(value);
      } else {
        sanitized[key] = value;
      }
    }

    return sanitized;
  }

  // Validate and sanitize contact form data
  validateAndSanitizeContactForm(data) {
    const sanitized = this.sanitizeInput(data);
    return this.validateContactForm(sanitized);
  }

  // Validate and sanitize enrollment form data
  validateAndSanitizeEnrollmentForm(data) {
    const sanitized = this.sanitizeInput(data);
    return this.validateEnrollmentForm(sanitized);
  }

  // Get validation rules for a specific form type
  getValidationRules(formType) {
    return this.validationRules[formType] || {};
  }

  // Add custom validation rule
  addCustomValidationRule(formType, fieldName, rule) {
    if (!this.validationRules[formType]) {
      this.validationRules[formType] = {};
    }
    
    this.validationRules[formType][fieldName] = rule;
  }

  // Remove validation rule
  removeValidationRule(formType, fieldName) {
    if (this.validationRules[formType] && this.validationRules[formType][fieldName]) {
      delete this.validationRules[formType][fieldName];
    }
  }

  // Get field validation summary
  getFieldValidationSummary(fieldName, value, formType) {
    const rules = this.validationRules[formType]?.[fieldName];
    
    if (!rules) {
      return {
        field: fieldName,
        valid: false,
        error: 'No validation rules defined'
      };
    }

    const validation = this.validateField(fieldName, value, rules);
    
    return {
      field: fieldName,
      valid: validation.isValid,
      error: validation.isValid ? null : validation.errorMessage,
      type: validation.validationType
    };
  }

  // Validate multiple fields at once
  validateMultipleFields(fields, formType) {
    const results = {};
    
    for (const [fieldName, value] of Object.entries(fields)) {
      results[fieldName] = this.getFieldValidationSummary(fieldName, value, formType);
    }
    
    return results;
  }

  // Get validation statistics
  getValidationStatistics() {
    const stats = {
      totalRules: 0,
      formTypes: Object.keys(this.validationRules),
      fieldCounts: {}
    };

    for (const [formType, rules] of Object.entries(this.validationRules)) {
      stats.fieldCounts[formType] = Object.keys(rules).length;
      stats.totalRules += Object.keys(rules).length;
    }

    return stats;
  }

  // Export validation rules
  exportValidationRules() {
    return JSON.stringify(this.validationRules, null, 2);
  }

  // Import validation rules
  importValidationRules(rulesJson) {
    try {
      const rules = JSON.parse(rulesJson);
      this.validationRules = rules;
      return true;
    } catch (error) {
      console.error('Failed to import validation rules:', error.message);
      return false;
    }
  }
}

// Create singleton instance
const validationService = new ValidationService();

module.exports = validationService;
