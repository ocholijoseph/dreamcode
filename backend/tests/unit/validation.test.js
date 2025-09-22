const validationService = require('../../services/validationService');

describe('Validation Service Unit Tests', () => {
  describe('Contact Form Validation', () => {
    it('should validate valid contact form data', () => {
      const validData = {
        name: 'John Doe',
        email: 'john.doe@example.com',
        course: 'coding-bootcamp',
        message: 'I am interested in learning web development'
      };

      const result = validationService.validateContactForm(validData);
      
      expect(result.isValid).toBe(true);
      expect(result.errors).toHaveLength(0);
      expect(result.validations).toHaveLength(4);
    });

    it('should reject contact form with missing required fields', () => {
      const invalidData = {
        name: 'John Doe',
        email: 'john.doe@example.com'
        // Missing course
      };

      const result = validationService.validateContactForm(invalidData);
      
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('course is required');
    });

    it('should reject contact form with invalid email', () => {
      const invalidData = {
        name: 'John Doe',
        email: 'invalid-email',
        course: 'coding-bootcamp'
      };

      const result = validationService.validateContactForm(invalidData);
      
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Invalid email format');
    });

    it('should reject contact form with invalid course', () => {
      const invalidData = {
        name: 'John Doe',
        email: 'john.doe@example.com',
        course: 'invalid-course'
      };

      const result = validationService.validateContactForm(invalidData);
      
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Invalid course selection');
    });

    it('should reject contact form with name too short', () => {
      const invalidData = {
        name: 'J',
        email: 'john.doe@example.com',
        course: 'coding-bootcamp'
      };

      const result = validationService.validateContactForm(invalidData);
      
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('name must be at least 2 characters');
    });

    it('should reject contact form with name too long', () => {
      const invalidData = {
        name: 'A'.repeat(101),
        email: 'john.doe@example.com',
        course: 'coding-bootcamp'
      };

      const result = validationService.validateContactForm(invalidData);
      
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('name must be less than 100 characters');
    });

    it('should reject contact form with message too long', () => {
      const invalidData = {
        name: 'John Doe',
        email: 'john.doe@example.com',
        course: 'coding-bootcamp',
        message: 'A'.repeat(1001)
      };

      const result = validationService.validateContactForm(invalidData);
      
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('message must be less than 1000 characters');
    });
  });

  describe('Enrollment Form Validation', () => {
    it('should validate valid enrollment form data', () => {
      const validData = {
        name: 'Jane Smith',
        email: 'jane.smith@example.com',
        phone: '+1234567890',
        course: 'coding-bootcamp',
        experience: 'beginner',
        goals: 'I want to become a full-stack developer',
        source: 'google',
        terms: 'true',
        newsletter: 'false'
      };

      const result = validationService.validateEnrollmentForm(validData);
      
      expect(result.isValid).toBe(true);
      expect(result.errors).toHaveLength(0);
      expect(result.validations).toHaveLength(9);
    });

    it('should reject enrollment form with missing required fields', () => {
      const invalidData = {
        name: 'Jane Smith',
        email: 'jane.smith@example.com'
        // Missing phone, course, terms
      };

      const result = validationService.validateEnrollmentForm(invalidData);
      
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('phone is required');
      expect(result.errors).toContain('course is required');
      expect(result.errors).toContain('terms must be accepted');
    });

    it('should reject enrollment form with invalid phone', () => {
      const invalidData = {
        name: 'Jane Smith',
        email: 'jane.smith@example.com',
        phone: 'invalid-phone',
        course: 'coding-bootcamp',
        terms: 'true'
      };

      const result = validationService.validateEnrollmentForm(invalidData);
      
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Invalid phone format');
    });

    it('should reject enrollment form with invalid experience level', () => {
      const invalidData = {
        name: 'Jane Smith',
        email: 'jane.smith@example.com',
        phone: '+1234567890',
        course: 'coding-bootcamp',
        experience: 'invalid-level',
        terms: 'true'
      };

      const result = validationService.validateEnrollmentForm(invalidData);
      
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Invalid experience level');
    });

    it('should reject enrollment form with invalid source', () => {
      const invalidData = {
        name: 'Jane Smith',
        email: 'jane.smith@example.com',
        phone: '+1234567890',
        course: 'coding-bootcamp',
        source: 'invalid-source',
        terms: 'true'
      };

      const result = validationService.validateEnrollmentForm(invalidData);
      
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Invalid source selection');
    });

    it('should reject enrollment form with goals too long', () => {
      const invalidData = {
        name: 'Jane Smith',
        email: 'jane.smith@example.com',
        phone: '+1234567890',
        course: 'coding-bootcamp',
        goals: 'A'.repeat(2001),
        terms: 'true'
      };

      const result = validationService.validateEnrollmentForm(invalidData);
      
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('goals must be less than 2000 characters');
    });
  });

  describe('Input Sanitization', () => {
    it('should sanitize input data', () => {
      const inputData = {
        name: 'John <script>alert("xss")</script> Doe',
        email: 'john.doe@example.com',
        message: 'Hello <img src="x" onerror="alert(1)">'
      };

      const sanitized = validationService.sanitizeInput(inputData);
      
      expect(sanitized.name).toBe('John alert("xss") Doe');
      expect(sanitized.email).toBe('john.doe@example.com');
      expect(sanitized.message).toBe('Hello ');
    });

    it('should handle nested objects in sanitization', () => {
      const inputData = {
        user: {
          name: 'John <script>alert("xss")</script>',
          email: 'john@example.com'
        }
      };

      const sanitized = validationService.sanitizeInput(inputData);
      
      expect(sanitized.user.name).toBe('John alert("xss")');
      expect(sanitized.user.email).toBe('john@example.com');
    });
  });

  describe('Field Validation', () => {
    it('should validate individual fields', () => {
      const nameValidation = validationService.getFieldValidationSummary('name', 'John Doe', 'contact');
      
      expect(nameValidation.valid).toBe(true);
      expect(nameValidation.error).toBeNull();
    });

    it('should validate multiple fields', () => {
      const fields = {
        name: 'John Doe',
        email: 'john.doe@example.com',
        course: 'coding-bootcamp'
      };

      const results = validationService.validateMultipleFields(fields, 'contact');
      
      expect(results.name.valid).toBe(true);
      expect(results.email.valid).toBe(true);
      expect(results.course.valid).toBe(true);
    });
  });

  describe('Validation Rules Management', () => {
    it('should get validation rules for form type', () => {
      const contactRules = validationService.getValidationRules('contact');
      const enrollmentRules = validationService.getValidationRules('enrollment');
      
      expect(contactRules).toHaveProperty('name');
      expect(contactRules).toHaveProperty('email');
      expect(contactRules).toHaveProperty('course');
      
      expect(enrollmentRules).toHaveProperty('name');
      expect(enrollmentRules).toHaveProperty('email');
      expect(enrollmentRules).toHaveProperty('phone');
      expect(enrollmentRules).toHaveProperty('terms');
    });

    it('should add custom validation rule', () => {
      validationService.addCustomValidationRule('contact', 'customField', {
        required: true,
        minLength: 5
      });

      const rules = validationService.getValidationRules('contact');
      expect(rules).toHaveProperty('customField');
    });

    it('should remove validation rule', () => {
      validationService.removeValidationRule('contact', 'customField');
      
      const rules = validationService.getValidationRules('contact');
      expect(rules).not.toHaveProperty('customField');
    });
  });

  describe('Validation Statistics', () => {
    it('should get validation statistics', () => {
      const stats = validationService.getValidationStatistics();
      
      expect(stats).toHaveProperty('totalRules');
      expect(stats).toHaveProperty('formTypes');
      expect(stats).toHaveProperty('fieldCounts');
      expect(stats.formTypes).toContain('contact');
      expect(stats.formTypes).toContain('enrollment');
    });
  });
});
