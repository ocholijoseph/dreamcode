const request = require('supertest');
const app = require('../../../server');
const fs = require('fs');
const path = require('path');

describe('Enrollment Form Integration Tests', () => {
  const logPath = path.join(__dirname, '../../../logs/enrollment.log');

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

  describe('Enrollment Form Submission Flow', () => {
    it('should complete full enrollment application flow', async () => {
      const enrollmentData = {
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

      // Step 1: Submit enrollment application
      const response = await request(app)
        .post('/api/enrollment')
        .set('Content-Type', 'application/json')
        .send(enrollmentData)
        .expect(200);

      // Step 2: Verify response structure
      expect(response.body).toHaveProperty('success', true);
      expect(response.body).toHaveProperty('message');
      expect(response.body).toHaveProperty('applicationId');
      expect(response.body.applicationId).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i);

      // Step 3: Verify log file was created
      expect(fs.existsSync(logPath)).toBe(true);

      // Step 4: Verify log content
      const logContent = fs.readFileSync(logPath, 'utf8');
      const logEntries = logContent.trim().split('\n');
      expect(logEntries.length).toBe(1);

      const logEntry = JSON.parse(logEntries[0]);
      expect(logEntry.type).toBe('enrollment');
      expect(logEntry.data.name).toBe(enrollmentData.name);
      expect(logEntry.data.email).toBe(enrollmentData.email);
      expect(logEntry.data.phone).toBe(enrollmentData.phone);
      expect(logEntry.data.course).toBe(enrollmentData.course);
      expect(logEntry.data.experience).toBe(enrollmentData.experience);
      expect(logEntry.data.goals).toBe(enrollmentData.goals);
      expect(logEntry.data.source).toBe(enrollmentData.source);
      expect(logEntry.data.newsletter).toBe('false');
      expect(logEntry.timestamp).toBeDefined();
    });

    it('should handle enrollment application with minimal required fields', async () => {
      const enrollmentData = {
        name: 'John Doe',
        email: 'john.doe@example.com',
        phone: '+1234567890',
        course: 'ai-development',
        terms: 'true'
        // No optional fields
      };

      const response = await request(app)
        .post('/api/enrollment')
        .set('Content-Type', 'application/json')
        .send(enrollmentData)
        .expect(200);

      expect(response.body).toHaveProperty('success', true);

      // Verify log entry
      const logContent = fs.readFileSync(logPath, 'utf8');
      const logEntry = JSON.parse(logContent.trim());
      expect(logEntry.data.name).toBe(enrollmentData.name);
      expect(logEntry.data.email).toBe(enrollmentData.email);
      expect(logEntry.data.phone).toBe(enrollmentData.phone);
      expect(logEntry.data.course).toBe(enrollmentData.course);
      expect(logEntry.data.experience).toBeUndefined();
      expect(logEntry.data.goals).toBeUndefined();
      expect(logEntry.data.source).toBeUndefined();
    });

    it('should handle enrollment application with newsletter opt-in', async () => {
      const enrollmentData = {
        name: 'Newsletter User',
        email: 'newsletter@example.com',
        phone: '+1234567890',
        course: 'computer-essentials',
        terms: 'true',
        newsletter: 'true'
      };

      const response = await request(app)
        .post('/api/enrollment')
        .set('Content-Type', 'application/json')
        .send(enrollmentData)
        .expect(200);

      expect(response.body).toHaveProperty('success', true);

      // Verify log entry includes newsletter opt-in
      const logContent = fs.readFileSync(logPath, 'utf8');
      const logEntry = JSON.parse(logContent.trim());
      expect(logEntry.data.newsletter).toBe('true');
    });

    it('should handle multiple enrollment applications', async () => {
      const applications = [
        {
          name: 'Applicant One',
          email: 'applicant1@example.com',
          phone: '+1234567890',
          course: 'coding-bootcamp',
          terms: 'true'
        },
        {
          name: 'Applicant Two',
          email: 'applicant2@example.com',
          phone: '+0987654321',
          course: 'ai-development',
          terms: 'true'
        }
      ];

      // Submit multiple applications
      for (const application of applications) {
        await request(app)
          .post('/api/enrollment')
          .send(application)
          .expect(200);
      }

      // Verify all applications were logged
      const logContent = fs.readFileSync(logPath, 'utf8');
      const logEntries = logContent.trim().split('\n');
      expect(logEntries.length).toBe(2);

      logEntries.forEach((entry, index) => {
        const logEntry = JSON.parse(entry);
        expect(logEntry.data.name).toBe(applications[index].name);
        expect(logEntry.data.email).toBe(applications[index].email);
        expect(logEntry.data.course).toBe(applications[index].course);
      });
    });

    it('should handle enrollment form validation errors', async () => {
      const invalidData = {
        name: 'J', // Too short
        email: 'invalid-email',
        phone: 'invalid-phone',
        course: 'invalid-course'
        // Missing terms
      };

      const response = await request(app)
        .post('/api/enrollment')
        .send(invalidData)
        .expect(400);

      expect(response.body).toHaveProperty('error');

      // Verify no log entry was created for invalid submission
      expect(fs.existsSync(logPath)).toBe(false);
    });

    it('should handle server errors during enrollment submission', async () => {
      const enrollmentData = {
        name: 'Jane Smith',
        email: 'jane.smith@example.com',
        phone: '+1234567890',
        course: 'coding-bootcamp',
        terms: 'true'
      };

      // Mock file system error
      const originalWriteFileSync = fs.writeFileSync;
      fs.writeFileSync = jest.fn().mockImplementation(() => {
        throw new Error('File system error');
      });

      const response = await request(app)
        .post('/api/enrollment')
        .set('Content-Type', 'application/json')
        .send(enrollmentData)
        .expect(500);

      expect(response.body).toHaveProperty('error');
      expect(response.body.error).toContain('Internal server error');

      // Restore original function
      fs.writeFileSync = originalWriteFileSync;
    });
  });
});
