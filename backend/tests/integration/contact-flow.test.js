const request = require('supertest');
const app = require('../../../server');
const fs = require('fs');
const path = require('path');

describe('Contact Form Integration Tests', () => {
  const logPath = path.join(__dirname, '../../../logs/contact.log');

  beforeEach(() => {
    // Clean up log file before each test
    if (fs.existsSync(logPath)) {
      fs.unlinkSync(logPath);
    }
  });

  afterEach(() => {
    // Clean up log file after each test
    if (fs.existsSync(logPath)) {
      fs.unlinkSync(logPath);
    }
  });

  describe('Contact Form Submission Flow', () => {
    it('should complete full contact form submission flow', async () => {
      const contactData = {
        name: 'John Doe',
        email: 'john.doe@example.com',
        course: 'coding-bootcamp',
        message: 'I am interested in learning web development'
      };

      // Step 1: Submit contact form
      const response = await request(app)
        .post('/api/contact')
        .set('Content-Type', 'application/json')
        .send(contactData)
        .expect(200);

      // Step 2: Verify response structure
      expect(response.body).toHaveProperty('success', true);
      expect(response.body).toHaveProperty('message');
      expect(response.body).toHaveProperty('submissionId');
      expect(response.body.submissionId).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i);

      // Step 3: Verify log file was created
      expect(fs.existsSync(logPath)).toBe(true);

      // Step 4: Verify log content
      const logContent = fs.readFileSync(logPath, 'utf8');
      const logEntries = logContent.trim().split('\n');
      expect(logEntries.length).toBe(1);

      const logEntry = JSON.parse(logEntries[0]);
      expect(logEntry.type).toBe('contact');
      expect(logEntry.data.name).toBe(contactData.name);
      expect(logEntry.data.email).toBe(contactData.email);
      expect(logEntry.data.course).toBe(contactData.course);
      expect(logEntry.data.message).toBe(contactData.message);
      expect(logEntry.timestamp).toBeDefined();
    });

    it('should handle contact form submission without optional message', async () => {
      const contactData = {
        name: 'Jane Smith',
        email: 'jane.smith@example.com',
        course: 'ai-development'
        // No message provided
      };

      const response = await request(app)
        .post('/api/contact')
        .set('Content-Type', 'application/json')
        .send(contactData)
        .expect(200);

      expect(response.body).toHaveProperty('success', true);

      // Verify log entry
      const logContent = fs.readFileSync(logPath, 'utf8');
      const logEntry = JSON.parse(logContent.trim());
      expect(logEntry.data.message).toBe('');
    });

    it('should handle multiple contact form submissions', async () => {
      const submissions = [
        {
          name: 'User One',
          email: 'user1@example.com',
          course: 'coding-bootcamp',
          message: 'First submission'
        },
        {
          name: 'User Two',
          email: 'user2@example.com',
          course: 'computer-essentials',
          message: 'Second submission'
        }
      ];

      // Submit multiple forms
      for (const submission of submissions) {
        await request(app)
          .post('/api/contact')
          .send(submission)
          .expect(200);
      }

      // Verify all submissions were logged
      const logContent = fs.readFileSync(logPath, 'utf8');
      const logEntries = logContent.trim().split('\n');
      expect(logEntries.length).toBe(2);

      logEntries.forEach((entry, index) => {
        const logEntry = JSON.parse(entry);
        expect(logEntry.data.name).toBe(submissions[index].name);
        expect(logEntry.data.email).toBe(submissions[index].email);
        expect(logEntry.data.course).toBe(submissions[index].course);
      });
    });

    it('should handle contact form validation errors', async () => {
      const invalidData = {
        name: 'J', // Too short
        email: 'invalid-email',
        course: 'invalid-course'
      };

      const response = await request(app)
        .post('/api/contact')
        .send(invalidData)
        .expect(400);

      expect(response.body).toHaveProperty('error');

      // Verify no log entry was created for invalid submission
      expect(fs.existsSync(logPath)).toBe(false);
    });

    it('should handle server errors during contact form submission', async () => {
      const contactData = {
        name: 'John Doe',
        email: 'john.doe@example.com',
        course: 'coding-bootcamp',
        message: 'Test message'
      };

      // Mock file system error
      const originalWriteFileSync = fs.writeFileSync;
      fs.writeFileSync = jest.fn().mockImplementation(() => {
        throw new Error('File system error');
      });

      const response = await request(app)
        .post('/api/contact')
        .set('Content-Type', 'application/json')
        .send(contactData)
        .expect(500);

      expect(response.body).toHaveProperty('error');
      expect(response.body.error).toContain('Internal server error');

      // Restore original function
      fs.writeFileSync = originalWriteFileSync;
    });
  });
});
