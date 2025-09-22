const request = require('supertest');
const app = require('../../../server'); // Adjust path as needed

describe('Enrollment API Contract Tests', () => {
  describe('POST /api/enrollment', () => {
    it('should accept valid enrollment application', async () => {
      const validApplication = {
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

      const response = await request(app)
        .post('/api/enrollment')
        .set('Content-Type', 'application/json')
        .send(validApplication)
        .expect(200);

      expect(response.body).toHaveProperty('success', true);
      expect(response.body).toHaveProperty('message');
      expect(response.body).toHaveProperty('applicationId');
      expect(response.body.applicationId).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i);
    });

    it('should reject application with missing required fields', async () => {
      const invalidApplication = {
        name: 'Jane Smith',
        email: 'jane.smith@example.com',
        // Missing phone, course, and terms
        experience: 'beginner'
      };

      const response = await request(app)
        .post('/api/enrollment')
        .set('Content-Type', 'application/json')
        .send(invalidApplication)
        .expect(400);

      expect(response.body).toHaveProperty('error');
      expect(response.body.error).toContain('Missing required fields');
    });

    it('should reject application with invalid email format', async () => {
      const invalidApplication = {
        name: 'Jane Smith',
        email: 'invalid-email',
        phone: '+1234567890',
        course: 'coding-bootcamp',
        terms: 'true'
      };

      const response = await request(app)
        .post('/api/enrollment')
        .set('Content-Type', 'application/json')
        .send(invalidApplication)
        .expect(400);

      expect(response.body).toHaveProperty('error');
      expect(response.body.error).toContain('Invalid email format');
    });

    it('should reject application with invalid phone format', async () => {
      const invalidApplication = {
        name: 'Jane Smith',
        email: 'jane.smith@example.com',
        phone: 'invalid-phone',
        course: 'coding-bootcamp',
        terms: 'true'
      };

      const response = await request(app)
        .post('/api/enrollment')
        .set('Content-Type', 'application/json')
        .send(invalidApplication)
        .expect(400);

      expect(response.body).toHaveProperty('error');
      expect(response.body.error).toContain('Invalid phone format');
    });

    it('should reject application with invalid course selection', async () => {
      const invalidApplication = {
        name: 'Jane Smith',
        email: 'jane.smith@example.com',
        phone: '+1234567890',
        course: 'invalid-course',
        terms: 'true'
      };

      const response = await request(app)
        .post('/api/enrollment')
        .set('Content-Type', 'application/json')
        .send(invalidApplication)
        .expect(400);

      expect(response.body).toHaveProperty('error');
    });

    it('should reject application with invalid experience level', async () => {
      const invalidApplication = {
        name: 'Jane Smith',
        email: 'jane.smith@example.com',
        phone: '+1234567890',
        course: 'coding-bootcamp',
        experience: 'invalid-level',
        terms: 'true'
      };

      const response = await request(app)
        .post('/api/enrollment')
        .set('Content-Type', 'application/json')
        .send(invalidApplication)
        .expect(400);

      expect(response.body).toHaveProperty('error');
    });

    it('should reject application with invalid source', async () => {
      const invalidApplication = {
        name: 'Jane Smith',
        email: 'jane.smith@example.com',
        phone: '+1234567890',
        course: 'coding-bootcamp',
        source: 'invalid-source',
        terms: 'true'
      };

      const response = await request(app)
        .post('/api/enrollment')
        .set('Content-Type', 'application/json')
        .send(invalidApplication)
        .expect(400);

      expect(response.body).toHaveProperty('error');
    });

    it('should reject application without terms acceptance', async () => {
      const invalidApplication = {
        name: 'Jane Smith',
        email: 'jane.smith@example.com',
        phone: '+1234567890',
        course: 'coding-bootcamp'
        // Missing terms acceptance
      };

      const response = await request(app)
        .post('/api/enrollment')
        .set('Content-Type', 'application/json')
        .send(invalidApplication)
        .expect(400);

      expect(response.body).toHaveProperty('error');
      expect(response.body.error).toContain('Missing required fields');
    });

    it('should reject application with goals too long', async () => {
      const invalidApplication = {
        name: 'Jane Smith',
        email: 'jane.smith@example.com',
        phone: '+1234567890',
        course: 'coding-bootcamp',
        goals: 'A'.repeat(2001),
        terms: 'true'
      };

      const response = await request(app)
        .post('/api/enrollment')
        .set('Content-Type', 'application/json')
        .send(invalidApplication)
        .expect(400);

      expect(response.body).toHaveProperty('error');
    });

    it('should accept application with all optional fields', async () => {
      const validApplication = {
        name: 'Jane Smith',
        email: 'jane.smith@example.com',
        phone: '+1234567890',
        course: 'coding-bootcamp',
        experience: 'intermediate',
        goals: 'I want to advance my career in software development',
        source: 'referral',
        terms: 'true',
        newsletter: 'true'
      };

      const response = await request(app)
        .post('/api/enrollment')
        .set('Content-Type', 'application/json')
        .send(validApplication)
        .expect(200);

      expect(response.body).toHaveProperty('success', true);
    });

    it('should accept application with minimal required fields', async () => {
      const validApplication = {
        name: 'Jane Smith',
        email: 'jane.smith@example.com',
        phone: '+1234567890',
        course: 'coding-bootcamp',
        terms: 'true'
        // No optional fields
      };

      const response = await request(app)
        .post('/api/enrollment')
        .set('Content-Type', 'application/json')
        .send(validApplication)
        .expect(200);

      expect(response.body).toHaveProperty('success', true);
    });

    it('should handle server errors gracefully', async () => {
      const validApplication = {
        name: 'Jane Smith',
        email: 'jane.smith@example.com',
        phone: '+1234567890',
        course: 'coding-bootcamp',
        terms: 'true'
      };

      // Mock email service failure
      const nodemailer = require('nodemailer');
      const originalCreateTransport = nodemailer.createTransport;
      nodemailer.createTransport = jest.fn().mockReturnValue({
        sendMail: jest.fn().mockRejectedValue(new Error('Email service unavailable'))
      });

      const response = await request(app)
        .post('/api/enrollment')
        .set('Content-Type', 'application/json')
        .send(validApplication)
        .expect(500);

      expect(response.body).toHaveProperty('error');
      expect(response.body.error).toContain('Internal server error');

      // Restore original function
      nodemailer.createTransport = originalCreateTransport;
    });
  });
});
