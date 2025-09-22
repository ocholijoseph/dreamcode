const fs = require('fs');
const path = require('path');
const loggingService = require('../../services/loggingService');
const SubmissionLog = require('../../models/SubmissionLog');

// Mock fs module
jest.mock('fs');

describe('Logging Service Unit Tests', () => {
  const mockLogsDir = '/mock/logs';
  const mockContactLogPath = path.join(mockLogsDir, 'contact.log');
  const mockEnrollmentLogPath = path.join(mockLogsDir, 'enrollment.log');

  beforeEach(() => {
    // Reset all mocks
    jest.clearAllMocks();
    
    // Mock fs.existsSync to return true for logs directory
    fs.existsSync.mockImplementation((filePath) => {
      if (filePath === mockLogsDir) return true;
      if (filePath === mockContactLogPath) return true;
      if (filePath === mockEnrollmentLogPath) return true;
      return false;
    });
    
    // Mock fs.mkdirSync
    fs.mkdirSync.mockImplementation(() => {});
    
    // Mock fs.appendFileSync
    fs.appendFileSync.mockImplementation(() => {});
    
    // Mock fs.readFileSync
    fs.readFileSync.mockImplementation((filePath) => {
      if (filePath === mockContactLogPath) {
        return JSON.stringify({
          id: 'test-contact-id',
          submissionType: 'contact',
          submissionId: 'contact-submission-id',
          data: { name: 'John Doe', email: 'john@example.com' },
          loggedAt: new Date().toISOString(),
          processed: false,
          archived: false
        }) + '\n';
      }
      if (filePath === mockEnrollmentLogPath) {
        return JSON.stringify({
          id: 'test-enrollment-id',
          submissionType: 'enrollment',
          submissionId: 'enrollment-submission-id',
          data: { name: 'Jane Smith', email: 'jane@example.com' },
          loggedAt: new Date().toISOString(),
          processed: false,
          archived: false
        }) + '\n';
      }
      return '';
    });
    
    // Mock fs.writeFileSync
    fs.writeFileSync.mockImplementation(() => {});
    
    // Mock fs.statSync
    fs.statSync.mockImplementation(() => ({
      size: 1024 * 1024 // 1MB
    }));
    
    // Mock fs.renameSync
    fs.renameSync.mockImplementation(() => {});
  });

  describe('Service Initialization', () => {
    it('should ensure logs directory exists', () => {
      // Reset mock to simulate directory not existing
      fs.existsSync.mockImplementation(() => false);
      
      // Re-require the service to trigger initialization
      jest.resetModules();
      require('../../services/loggingService');
      
      expect(fs.mkdirSync).toHaveBeenCalledWith(mockLogsDir, { recursive: true });
    });
  });

  describe('Contact Submission Logging', () => {
    it('should log contact submission successfully', async () => {
      const contactSubmission = {
        id: 'test-contact-id',
        name: 'John Doe',
        email: 'john.doe@example.com',
        course: 'coding-bootcamp',
        message: 'Test message',
        submittedAt: new Date().toISOString(),
        ipAddress: '127.0.0.1',
        userAgent: 'test-agent',
        toJSON: () => ({
          id: 'test-contact-id',
          name: 'John Doe',
          email: 'john.doe@example.com',
          course: 'coding-bootcamp',
          message: 'Test message',
          submittedAt: new Date().toISOString(),
          ipAddress: '127.0.0.1',
          userAgent: 'test-agent'
        })
      };

      const result = await loggingService.logContactSubmission(contactSubmission);

      expect(fs.appendFileSync).toHaveBeenCalledWith(
        mockContactLogPath,
        expect.stringContaining('test-contact-id')
      );
      expect(result).toBeInstanceOf(SubmissionLog);
      expect(result.submissionType).toBe(SubmissionLog.TYPES.CONTACT);
    });

    it('should handle logging errors', async () => {
      fs.appendFileSync.mockImplementation(() => {
        throw new Error('File system error');
      });

      const contactSubmission = {
        id: 'test-contact-id',
        toJSON: () => ({ id: 'test-contact-id' })
      };

      await expect(loggingService.logContactSubmission(contactSubmission))
        .rejects.toThrow('File system error');
    });
  });

  describe('Enrollment Application Logging', () => {
    it('should log enrollment application successfully', async () => {
      const enrollmentApplication = {
        id: 'test-enrollment-id',
        name: 'Jane Smith',
        email: 'jane.smith@example.com',
        phone: '+1234567890',
        course: 'ai-development',
        terms: 'true',
        toJSON: () => ({
          id: 'test-enrollment-id',
          name: 'Jane Smith',
          email: 'jane.smith@example.com',
          phone: '+1234567890',
          course: 'ai-development',
          terms: 'true'
        })
      };

      const result = await loggingService.logEnrollmentApplication(enrollmentApplication);

      expect(fs.appendFileSync).toHaveBeenCalledWith(
        mockEnrollmentLogPath,
        expect.stringContaining('test-enrollment-id')
      );
      expect(result).toBeInstanceOf(SubmissionLog);
      expect(result.submissionType).toBe(SubmissionLog.TYPES.ENROLLMENT);
    });
  });

  describe('Log Reading', () => {
    it('should read contact logs', () => {
      const logs = loggingService.readContactLogs();
      
      expect(logs).toHaveLength(1);
      expect(logs[0]).toHaveProperty('id', 'test-contact-id');
      expect(logs[0]).toHaveProperty('submissionType', 'contact');
    });

    it('should read enrollment logs', () => {
      const logs = loggingService.readEnrollmentLogs();
      
      expect(logs).toHaveLength(1);
      expect(logs[0]).toHaveProperty('id', 'test-enrollment-id');
      expect(logs[0]).toHaveProperty('submissionType', 'enrollment');
    });

    it('should limit log reading', () => {
      // Mock multiple log entries
      fs.readFileSync.mockImplementation(() => {
        const logs = [];
        for (let i = 0; i < 5; i++) {
          logs.push(JSON.stringify({
            id: `test-id-${i}`,
            submissionType: 'contact',
            loggedAt: new Date().toISOString()
          }));
        }
        return logs.join('\n');
      });

      const logs = loggingService.readContactLogs(3);
      expect(logs).toHaveLength(3);
    });

    it('should handle missing log files', () => {
      fs.existsSync.mockImplementation(() => false);
      
      const logs = loggingService.readContactLogs();
      expect(logs).toHaveLength(0);
    });

    it('should handle malformed log entries', () => {
      fs.readFileSync.mockImplementation(() => {
        return 'valid-json\ninvalid-json\n{"id":"test"}\n';
      });

      const logs = loggingService.readContactLogs();
      expect(logs).toHaveLength(2); // Only valid entries
    });
  });

  describe('Log Statistics', () => {
    it('should get log statistics', () => {
      const stats = loggingService.getLogStatistics();
      
      expect(stats).toHaveProperty('contact');
      expect(stats).toHaveProperty('enrollment');
      expect(stats).toHaveProperty('total');
      expect(stats).toHaveProperty('lastUpdated');
      
      expect(stats.contact).toHaveProperty('total');
      expect(stats.contact).toHaveProperty('recent');
      expect(stats.contact).toHaveProperty('processed');
      expect(stats.contact).toHaveProperty('archived');
    });

    it('should handle statistics calculation errors', () => {
      fs.readFileSync.mockImplementation(() => {
        throw new Error('File read error');
      });

      const stats = loggingService.getLogStatistics();
      
      expect(stats.contact.total).toBe(0);
      expect(stats.enrollment.total).toBe(0);
      expect(stats.total).toBe(0);
      expect(stats).toHaveProperty('error');
    });
  });

  describe('Log Archiving', () => {
    it('should archive old logs', async () => {
      // Mock old log entries
      fs.readFileSync.mockImplementation(() => {
        const oldDate = new Date();
        oldDate.setDate(oldDate.getDate() - 100); // 100 days ago
        
        return JSON.stringify({
          id: 'old-log-id',
          submissionType: 'contact',
          loggedAt: oldDate.toISOString(),
          processed: false,
          archived: false
        }) + '\n';
      });

      const archivedCount = await loggingService.archiveOldLogs();
      
      expect(archivedCount).toBeGreaterThan(0);
      expect(fs.writeFileSync).toHaveBeenCalled();
    });
  });

  describe('Log Cleanup', () => {
    it('should cleanup expired logs', async () => {
      // Mock expired log entries
      fs.readFileSync.mockImplementation(() => {
        const expiredDate = new Date();
        expiredDate.setDate(expiredDate.getDate() - 400); // 400 days ago
        
        return JSON.stringify({
          id: 'expired-log-id',
          submissionType: 'contact',
          loggedAt: expiredDate.toISOString(),
          processed: false,
          archived: false
        }) + '\n';
      });

      const deletedCount = await loggingService.cleanupExpiredLogs();
      
      expect(deletedCount).toBeGreaterThan(0);
      expect(fs.writeFileSync).toHaveBeenCalled();
    });
  });

  describe('Log Search', () => {
    it('should search logs by query', () => {
      const results = loggingService.searchLogs('John Doe');
      
      expect(Array.isArray(results)).toBe(true);
    });

    it('should search logs by type', () => {
      const results = loggingService.searchLogs('test', 'contact');
      
      expect(Array.isArray(results)).toBe(true);
    });
  });

  describe('Log Export', () => {
    it('should export logs as JSON', () => {
      const exported = loggingService.exportLogs('contact', 'json');
      
      expect(typeof exported).toBe('string');
      expect(() => JSON.parse(exported)).not.toThrow();
    });

    it('should export logs as CSV', () => {
      const exported = loggingService.exportLogs('contact', 'csv');
      
      expect(typeof exported).toBe('string');
      expect(exported).toContain(',');
    });

    it('should handle export errors', () => {
      fs.readFileSync.mockImplementation(() => {
        throw new Error('Export error');
      });

      expect(() => loggingService.exportLogs('contact', 'json'))
        .toThrow('Export error');
    });
  });

  describe('Service Status', () => {
    it('should get service status', () => {
      const status = loggingService.getStatus();
      
      expect(status).toHaveProperty('logsDirectory');
      expect(status).toHaveProperty('directoryExists');
      expect(status).toHaveProperty('contactLogExists');
      expect(status).toHaveProperty('enrollmentLogExists');
      expect(status).toHaveProperty('lastChecked');
    });
  });
});
