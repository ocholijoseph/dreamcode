const fs = require('fs');
const path = require('path');
const SubmissionLog = require('../models/SubmissionLog');

class LoggingService {
  constructor() {
    this.logsDirectory = path.join(__dirname, '../../logs');
    this.ensureLogsDirectory();
  }

  // Ensure logs directory exists
  ensureLogsDirectory() {
    if (!fs.existsSync(this.logsDirectory)) {
      fs.mkdirSync(this.logsDirectory, { recursive: true });
    }
  }

  // Log contact submission
  async logContactSubmission(contactSubmission) {
    try {
      const logEntry = SubmissionLog.createFromSubmission(
        contactSubmission,
        SubmissionLog.TYPES.CONTACT
      );

      const logPath = path.join(this.logsDirectory, 'contact.log');
      const logLine = JSON.stringify(logEntry.toJSON()) + '\n';
      
      fs.appendFileSync(logPath, logLine);
      
      console.log(`Contact submission logged: ${logEntry.id}`);
      return logEntry;
    } catch (error) {
      console.error('Failed to log contact submission:', error.message);
      throw error;
    }
  }

  // Log enrollment application
  async logEnrollmentApplication(enrollmentApplication) {
    try {
      const logEntry = SubmissionLog.createFromSubmission(
        enrollmentApplication,
        SubmissionLog.TYPES.ENROLLMENT
      );

      const logPath = path.join(this.logsDirectory, 'enrollment.log');
      const logLine = JSON.stringify(logEntry.toJSON()) + '\n';
      
      fs.appendFileSync(logPath, logLine);
      
      console.log(`Enrollment application logged: ${logEntry.id}`);
      return logEntry;
    } catch (error) {
      console.error('Failed to log enrollment application:', error.message);
      throw error;
    }
  }

  // Read contact logs
  readContactLogs(limit = null) {
    try {
      const logPath = path.join(this.logsDirectory, 'contact.log');
      
      if (!fs.existsSync(logPath)) {
        return [];
      }

      const logContent = fs.readFileSync(logPath, 'utf8');
      const logLines = logContent.trim().split('\n').filter(line => line.trim());
      
      const logs = logLines.map(line => {
        try {
          return JSON.parse(line);
        } catch (error) {
          console.error('Failed to parse log line:', error.message);
          return null;
        }
      }).filter(log => log !== null);

      return limit ? logs.slice(-limit) : logs;
    } catch (error) {
      console.error('Failed to read contact logs:', error.message);
      return [];
    }
  }

  // Read enrollment logs
  readEnrollmentLogs(limit = null) {
    try {
      const logPath = path.join(this.logsDirectory, 'enrollment.log');
      
      if (!fs.existsSync(logPath)) {
        return [];
      }

      const logContent = fs.readFileSync(logPath, 'utf8');
      const logLines = logContent.trim().split('\n').filter(line => line.trim());
      
      const logs = logLines.map(line => {
        try {
          return JSON.parse(line);
        } catch (error) {
          console.error('Failed to parse log line:', error.message);
          return null;
        }
      }).filter(log => log !== null);

      return limit ? logs.slice(-limit) : logs;
    } catch (error) {
      console.error('Failed to read enrollment logs:', error.message);
      return [];
    }
  }

  // Get log statistics
  getLogStatistics() {
    try {
      const contactLogs = this.readContactLogs();
      const enrollmentLogs = this.readEnrollmentLogs();
      
      const stats = {
        contact: {
          total: contactLogs.length,
          recent: contactLogs.filter(log => {
            const logDate = new Date(log.loggedAt);
            const now = new Date();
            const hoursDiff = (now - logDate) / (1000 * 60 * 60);
            return hoursDiff < 24;
          }).length,
          processed: contactLogs.filter(log => log.processed).length,
          archived: contactLogs.filter(log => log.archived).length
        },
        enrollment: {
          total: enrollmentLogs.length,
          recent: enrollmentLogs.filter(log => {
            const logDate = new Date(log.loggedAt);
            const now = new Date();
            const hoursDiff = (now - logDate) / (1000 * 60 * 60);
            return hoursDiff < 24;
          }).length,
          processed: enrollmentLogs.filter(log => log.processed).length,
          archived: enrollmentLogs.filter(log => log.archived).length
        },
        total: contactLogs.length + enrollmentLogs.length,
        lastUpdated: new Date().toISOString()
      };

      return stats;
    } catch (error) {
      console.error('Failed to get log statistics:', error.message);
      return {
        contact: { total: 0, recent: 0, processed: 0, archived: 0 },
        enrollment: { total: 0, recent: 0, processed: 0, archived: 0 },
        total: 0,
        lastUpdated: new Date().toISOString(),
        error: error.message
      };
    }
  }

  // Archive old logs
  async archiveOldLogs() {
    try {
      const contactLogs = this.readContactLogs();
      const enrollmentLogs = this.readEnrollmentLogs();
      
      let archivedCount = 0;

      // Archive old contact logs
      for (const log of contactLogs) {
        const logEntry = new SubmissionLog(log);
        if (logEntry.shouldBeArchived()) {
          logEntry.markAsArchived();
          this.updateLogEntry('contact', log.id, logEntry.toJSON());
          archivedCount++;
        }
      }

      // Archive old enrollment logs
      for (const log of enrollmentLogs) {
        const logEntry = new SubmissionLog(log);
        if (logEntry.shouldBeArchived()) {
          logEntry.markAsArchived();
          this.updateLogEntry('enrollment', log.id, logEntry.toJSON());
          archivedCount++;
        }
      }

      console.log(`Archived ${archivedCount} log entries`);
      return archivedCount;
    } catch (error) {
      console.error('Failed to archive old logs:', error.message);
      throw error;
    }
  }

  // Update log entry
  updateLogEntry(logType, logId, updatedLog) {
    try {
      const logPath = path.join(this.logsDirectory, `${logType}.log`);
      
      if (!fs.existsSync(logPath)) {
        return false;
      }

      const logContent = fs.readFileSync(logPath, 'utf8');
      const logLines = logContent.trim().split('\n');
      
      const updatedLines = logLines.map(line => {
        try {
          const log = JSON.parse(line);
          if (log.id === logId) {
            return JSON.stringify(updatedLog);
          }
          return line;
        } catch (error) {
          return line;
        }
      });

      fs.writeFileSync(logPath, updatedLines.join('\n') + '\n');
      return true;
    } catch (error) {
      console.error('Failed to update log entry:', error.message);
      return false;
    }
  }

  // Clean up expired logs
  async cleanupExpiredLogs() {
    try {
      const contactLogs = this.readContactLogs();
      const enrollmentLogs = this.readEnrollmentLogs();
      
      let deletedCount = 0;

      // Clean up expired contact logs
      const activeContactLogs = contactLogs.filter(log => {
        const logEntry = new SubmissionLog(log);
        return !logEntry.shouldBeDeleted();
      });

      if (activeContactLogs.length !== contactLogs.length) {
        this.writeLogs('contact', activeContactLogs);
        deletedCount += contactLogs.length - activeContactLogs.length;
      }

      // Clean up expired enrollment logs
      const activeEnrollmentLogs = enrollmentLogs.filter(log => {
        const logEntry = new SubmissionLog(log);
        return !logEntry.shouldBeDeleted();
      });

      if (activeEnrollmentLogs.length !== enrollmentLogs.length) {
        this.writeLogs('enrollment', activeEnrollmentLogs);
        deletedCount += enrollmentLogs.length - activeEnrollmentLogs.length;
      }

      console.log(`Cleaned up ${deletedCount} expired log entries`);
      return deletedCount;
    } catch (error) {
      console.error('Failed to cleanup expired logs:', error.message);
      throw error;
    }
  }

  // Write logs to file
  writeLogs(logType, logs) {
    try {
      const logPath = path.join(this.logsDirectory, `${logType}.log`);
      const logContent = logs.map(log => JSON.stringify(log)).join('\n') + '\n';
      
      fs.writeFileSync(logPath, logContent);
      return true;
    } catch (error) {
      console.error('Failed to write logs:', error.message);
      return false;
    }
  }

  // Search logs
  searchLogs(query, logType = null) {
    try {
      const results = [];
      
      if (!logType || logType === 'contact') {
        const contactLogs = this.readContactLogs();
        const contactResults = contactLogs.filter(log => 
          this.matchesQuery(log, query)
        );
        results.push(...contactResults.map(log => ({ ...log, type: 'contact' })));
      }
      
      if (!logType || logType === 'enrollment') {
        const enrollmentLogs = this.readEnrollmentLogs();
        const enrollmentResults = enrollmentLogs.filter(log => 
          this.matchesQuery(log, query)
        );
        results.push(...enrollmentResults.map(log => ({ ...log, type: 'enrollment' })));
      }
      
      return results;
    } catch (error) {
      console.error('Failed to search logs:', error.message);
      return [];
    }
  }

  // Check if log matches search query
  matchesQuery(log, query) {
    const searchString = JSON.stringify(log).toLowerCase();
    return searchString.includes(query.toLowerCase());
  }

  // Get service status
  getStatus() {
    return {
      logsDirectory: this.logsDirectory,
      directoryExists: fs.existsSync(this.logsDirectory),
      contactLogExists: fs.existsSync(path.join(this.logsDirectory, 'contact.log')),
      enrollmentLogExists: fs.existsSync(path.join(this.logsDirectory, 'enrollment.log')),
      lastChecked: new Date().toISOString()
    };
  }

  // Export logs
  exportLogs(logType, format = 'json') {
    try {
      const logs = logType === 'contact' ? this.readContactLogs() : 
                   logType === 'enrollment' ? this.readEnrollmentLogs() : 
                   [...this.readContactLogs(), ...this.readEnrollmentLogs()];
      
      if (format === 'json') {
        return JSON.stringify(logs, null, 2);
      } else if (format === 'csv') {
        return this.convertToCSV(logs);
      } else {
        throw new Error('Unsupported export format');
      }
    } catch (error) {
      console.error('Failed to export logs:', error.message);
      throw error;
    }
  }

  // Convert logs to CSV format
  convertToCSV(logs) {
    if (logs.length === 0) return '';
    
    const headers = Object.keys(logs[0]).join(',');
    const rows = logs.map(log => 
      Object.values(log).map(value => 
        typeof value === 'string' ? `"${value.replace(/"/g, '""')}"` : value
      ).join(',')
    );
    
    return [headers, ...rows].join('\n');
  }
}

// Create singleton instance
const loggingService = new LoggingService();

module.exports = loggingService;
