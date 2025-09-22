const request = require('supertest');
const app = require('../../../server');

describe('Form Validation Integration Tests', () => {
  describe('Contact Form Validation', () => {
    it('should validate required fields', async () => {
      const testCases = [
        {
          data: { email: 'test@example.com', course: 'coding-bootcamp' },
          expectedError: 'Missing required fields'
        },
        {
          data: { name: 'John Doe', course: 'coding-bootcamp' },
          expectedError: 'Missing required fields'
        },
        {
          data: { name: 'John Doe', email: 'test@example.com' },
          expectedError: 'Missing required fields'
        }
      ];

      for (const testCase of testCases) {
        const response = await request(app)
          .post('/api/contact')
          .set('Content-Type', 'application/json')
          .send(testCase.data)
          .expect(400);

        expect(response.body).toHaveProperty('error');
        expect(response.body.error).toContain(testCase.expectedError);
      }
    });

    it('should validate email format', async () => {
      const invalidEmails = [
        'invalid-email',
        'test@',
        '@example.com',
        'test.example.com',
        'test@.com',
        'test@example.',
        ''
      ];

      for (const email of invalidEmails) {
        const response = await request(app)
          .post('/api/contact')
          .send({
            name: 'John Doe',
            email: email,
            course: 'coding-bootcamp'
          })
          .expect(400);

        expect(response.body).toHaveProperty('error');
        expect(response.body.error).toContain('Invalid email format');
      }
    });

    it('should validate name length and format', async () => {
      const testCases = [
        {
          name: 'J', // Too short
          expectedError: 'Name must be between 2 and 100 characters'
        },
        {
          name: 'A'.repeat(101), // Too long
          expectedError: 'Name must be between 2 and 100 characters'
        },
        {
          name: 'John@Doe', // Invalid characters
          expectedError: 'Name contains invalid characters'
        }
      ];

      for (const testCase of testCases) {
        const response = await request(app)
          .post('/api/contact')
          .send({
            name: testCase.name,
            email: 'test@example.com',
            course: 'coding-bootcamp'
          })
          .expect(400);

        expect(response.body).toHaveProperty('error');
      }
    });

    it('should validate course selection', async () => {
      const invalidCourses = [
        'invalid-course',
        'coding',
        'bootcamp',
        'ai',
        'development',
        ''
      ];

      for (const course of invalidCourses) {
        const response = await request(app)
          .post('/api/contact')
          .send({
            name: 'John Doe',
            email: 'test@example.com',
            course: course
          })
          .expect(400);

        expect(response.body).toHaveProperty('error');
      }
    });

    it('should validate message length', async () => {
      const response = await request(app)
        .post('/api/contact')
        .send({
          name: 'John Doe',
          email: 'test@example.com',
          course: 'coding-bootcamp',
          message: 'A'.repeat(1001) // Too long
        })
        .expect(400);

      expect(response.body).toHaveProperty('error');
    });
  });

  describe('Enrollment Form Validation', () => {
    it('should validate required fields', async () => {
      const testCases = [
        {
          data: { email: 'test@example.com', phone: '+1234567890', course: 'coding-bootcamp', terms: 'true' },
          expectedError: 'Missing required fields'
        },
        {
          data: { name: 'John Doe', phone: '+1234567890', course: 'coding-bootcamp', terms: 'true' },
          expectedError: 'Missing required fields'
        },
        {
          data: { name: 'John Doe', email: 'test@example.com', course: 'coding-bootcamp', terms: 'true' },
          expectedError: 'Missing required fields'
        },
        {
          data: { name: 'John Doe', email: 'test@example.com', phone: '+1234567890', terms: 'true' },
          expectedError: 'Missing required fields'
        },
        {
          data: { name: 'John Doe', email: 'test@example.com', phone: '+1234567890', course: 'coding-bootcamp' },
          expectedError: 'Missing required fields'
        }
      ];

      for (const testCase of testCases) {
        const response = await request(app)
          .post('/api/enrollment')
          .set('Content-Type', 'application/json')
          .send(testCase.data)
          .expect(400);

        expect(response.body).toHaveProperty('error');
        expect(response.body.error).toContain(testCase.expectedError);
      }
    });

    it('should validate email format', async () => {
      const invalidEmails = [
        'invalid-email',
        'test@',
        '@example.com',
        'test.example.com',
        'test@.com',
        'test@example.',
        ''
      ];

      for (const email of invalidEmails) {
        const response = await request(app)
          .post('/api/enrollment')
          .send({
            name: 'John Doe',
            email: email,
            phone: '+1234567890',
            course: 'coding-bootcamp',
            terms: 'true'
          })
          .expect(400);

        expect(response.body).toHaveProperty('error');
        expect(response.body.error).toContain('Invalid email format');
      }
    });

    it('should validate phone format', async () => {
      const invalidPhones = [
        'invalid-phone',
        '123',
        '12345678901234567890', // Too long
        'abc1234567890',
        '+12345678901234567890', // Too long
        ''
      ];

      for (const phone of invalidPhones) {
        const response = await request(app)
          .post('/api/enrollment')
          .send({
            name: 'John Doe',
            email: 'test@example.com',
            phone: phone,
            course: 'coding-bootcamp',
            terms: 'true'
          })
          .expect(400);

        expect(response.body).toHaveProperty('error');
        expect(response.body.error).toContain('Invalid phone format');
      }
    });

    it('should validate course selection', async () => {
      const invalidCourses = [
        'invalid-course',
        'coding',
        'bootcamp',
        'ai',
        'development',
        ''
      ];

      for (const course of invalidCourses) {
        const response = await request(app)
          .post('/api/enrollment')
          .send({
            name: 'John Doe',
            email: 'test@example.com',
            phone: '+1234567890',
            course: course,
            terms: 'true'
          })
          .expect(400);

        expect(response.body).toHaveProperty('error');
      }
    });

    it('should validate experience level', async () => {
      const response = await request(app)
        .post('/api/enrollment')
        .send({
          name: 'John Doe',
          email: 'test@example.com',
          phone: '+1234567890',
          course: 'coding-bootcamp',
          experience: 'invalid-level',
          terms: 'true'
        })
        .expect(400);

      expect(response.body).toHaveProperty('error');
    });

    it('should validate source selection', async () => {
      const response = await request(app)
        .post('/api/enrollment')
        .send({
          name: 'John Doe',
          email: 'test@example.com',
          phone: '+1234567890',
          course: 'coding-bootcamp',
          source: 'invalid-source',
          terms: 'true'
        })
        .expect(400);

      expect(response.body).toHaveProperty('error');
    });

    it('should validate goals length', async () => {
      const response = await request(app)
        .post('/api/enrollment')
        .send({
          name: 'John Doe',
          email: 'test@example.com',
          phone: '+1234567890',
          course: 'coding-bootcamp',
          goals: 'A'.repeat(2001), // Too long
          terms: 'true'
        })
        .expect(400);

      expect(response.body).toHaveProperty('error');
    });

    it('should require terms acceptance', async () => {
      const response = await request(app)
        .post('/api/enrollment')
        .send({
          name: 'John Doe',
          email: 'test@example.com',
          phone: '+1234567890',
          course: 'coding-bootcamp'
          // Missing terms
        })
        .expect(400);

      expect(response.body).toHaveProperty('error');
      expect(response.body.error).toContain('Missing required fields');
    });
  });

  describe('Cross-Form Validation', () => {
    it('should handle valid data for both forms', async () => {
      const contactData = {
        name: 'John Doe',
        email: 'john.doe@example.com',
        course: 'coding-bootcamp',
        message: 'I am interested in learning'
      };

      const enrollmentData = {
        name: 'Jane Smith',
        email: 'jane.smith@example.com',
        phone: '+1234567890',
        course: 'ai-development',
        terms: 'true'
      };

      // Both should succeed
      await request(app)
        .post('/api/contact')
        .send(contactData)
        .expect(200);

      await request(app)
        .post('/api/enrollment')
        .send(enrollmentData)
        .expect(200);
    });

    it('should handle invalid data for both forms', async () => {
      const invalidContactData = {
        name: 'J',
        email: 'invalid-email',
        course: 'invalid-course'
      };

      const invalidEnrollmentData = {
        name: 'J',
        email: 'invalid-email',
        phone: 'invalid-phone',
        course: 'invalid-course'
      };

      // Both should fail
      await request(app)
        .post('/api/contact')
        .send(invalidContactData)
        .expect(400);

      await request(app)
        .post('/api/enrollment')
        .send(invalidEnrollmentData)
        .expect(400);
    });
  });
});
