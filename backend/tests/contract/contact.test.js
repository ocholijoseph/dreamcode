const request = require('supertest');
const app = require('../../../server'); // Adjust path as needed

describe('Contact API Contract Tests', () => {
  describe('POST /api/contact', () => {
    it('should accept valid contact form submission', async () => {
      const validSubmission = {
        name: 'John Doe',
        email: 'john.doe@example.com',
        course: 'coding-bootcamp',
        message: 'I am interested in learning web development'
      };

      const response = await request(app)
        .post('/api/contact')
        .set('Content-Type', 'application/json')
        .send(validSubmission)
        .expect(200);

      expect(response.body).toHaveProperty('success', true);
      expect(response.body).toHaveProperty('message');
      expect(response.body).toHaveProperty('submissionId');
      expect(response.body.submissionId).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i);
    });

    it('should reject submission with missing required fields', async () => {
      const invalidSubmission = {
        name: 'John Doe',
        // Missing email and course
        message: 'I am interested in learning'
      };

      const response = await request(app)
        .post('/api/contact')
        .set('Content-Type', 'application/json')
        .send(invalidSubmission)
        .expect(400);

      expect(response.body).toHaveProperty('error');
      expect(response.body.error).toContain('Missing required fields');
    });

    it('should reject submission with invalid email format', async () => {
      const invalidSubmission = {
        name: 'John Doe',
        email: 'invalid-email',
        course: 'coding-bootcamp',
        message: 'I am interested in learning'
      };

      const response = await request(app)
        .post('/api/contact')
        .set('Content-Type', 'application/json')
        .send(invalidSubmission)
        .expect(400);

      expect(response.body).toHaveProperty('error');
      expect(response.body.error).toContain('Invalid email format');
    });

    it('should reject submission with invalid course selection', async () => {
      const invalidSubmission = {
        name: 'John Doe',
        email: 'john.doe@example.com',
        course: 'invalid-course',
        message: 'I am interested in learning'
      };

      const response = await request(app)
        .post('/api/contact')
        .set('Content-Type', 'application/json')
        .send(invalidSubmission)
        .expect(400);

      expect(response.body).toHaveProperty('error');
    });

    it('should reject submission with name too short', async () => {
      const invalidSubmission = {
        name: 'J',
        email: 'john.doe@example.com',
        course: 'coding-bootcamp',
        message: 'I am interested in learning'
      };

      const response = await request(app)
        .post('/api/contact')
        .set('Content-Type', 'application/json')
        .send(invalidSubmission)
        .expect(400);

      expect(response.body).toHaveProperty('error');
    });

    it('should reject submission with name too long', async () => {
      const invalidSubmission = {
        name: 'A'.repeat(101),
        email: 'john.doe@example.com',
        course: 'coding-bootcamp',
        message: 'I am interested in learning'
      };

      const response = await request(app)
        .post('/api/contact')
        .set('Content-Type', 'application/json')
        .send(invalidSubmission)
        .expect(400);

      expect(response.body).toHaveProperty('error');
    });

    it('should reject submission with message too long', async () => {
      const invalidSubmission = {
        name: 'John Doe',
        email: 'john.doe@example.com',
        course: 'coding-bootcamp',
        message: 'A'.repeat(1001)
      };

      const response = await request(app)
        .post('/api/contact')
        .set('Content-Type', 'application/json')
        .send(invalidSubmission)
        .expect(400);

      expect(response.body).toHaveProperty('error');
    });

    it('should accept submission without optional message', async () => {
      const validSubmission = {
        name: 'John Doe',
        email: 'john.doe@example.com',
        course: 'coding-bootcamp'
        // No message provided
      };

      const response = await request(app)
        .post('/api/contact')
        .set('Content-Type', 'application/json')
        .send(validSubmission)
        .expect(200);

      expect(response.body).toHaveProperty('success', true);
    });

    it('should handle server errors gracefully', async () => {
      const validSubmission = {
        name: 'John Doe',
        email: 'john.doe@example.com',
        course: 'coding-bootcamp',
        message: 'I am interested in learning'
      };

      // Mock email service failure
      const nodemailer = require('nodemailer');
      const originalCreateTransport = nodemailer.createTransport;
      nodemailer.createTransport = jest.fn().mockReturnValue({
        sendMail: jest.fn().mockRejectedValue(new Error('Email service unavailable'))
      });

      const response = await request(app)
        .post('/api/contact')
        .set('Content-Type', 'application/json')
        .send(validSubmission)
        .expect(500);

      expect(response.body).toHaveProperty('error');
      expect(response.body.error).toContain('Internal server error');

      // Restore original function
      nodemailer.createTransport = originalCreateTransport;
    });
  });
});
