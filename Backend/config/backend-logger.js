// Backend/config/logger.js
// Comprehensive logging setup for development and production

const fs = require('fs');
const path = require('path');

// Create logs directory if it doesn't exist
const logsDir = path.join(__dirname, '../logs');
if (!fs.existsSync(logsDir)) {
  fs.mkdirSync(logsDir, { recursive: true });
}

const LOG_LEVELS = {
  ERROR: 0,
  WARN: 1,
  INFO: 2,
  DEBUG: 3,
};

const LOG_COLORS = {
  ERROR: '\x1b[31m',     // Red
  WARN: '\x1b[33m',      // Yellow
  INFO: '\x1b[36m',      // Cyan
  DEBUG: '\x1b[35m',     // Magenta
  RESET: '\x1b[0m',      // Reset
};

class Logger {
  constructor() {
    this.currentLogLevel = LOG_LEVELS[process.env.LOG_LEVEL || 'INFO'];
    this.isProduction = process.env.NODE_ENV === 'production';
  }

  _formatTimestamp() {
    const now = new Date();
    return now.toISOString();
  }

  _formatMessage(level, message, data = null) {
    const timestamp = this._formatTimestamp();
    const color = LOG_COLORS[level];
    const reset = LOG_COLORS.RESET;

    let output = `${color}[${timestamp}] [${level}]${reset} ${message}`;

    if (data && Object.keys(data).length > 0) {
      output += `\n${JSON.stringify(data, null, 2)}`;
    }

    return output;
  }

  _writeToFile(level, message, data = null) {
    if (!this.isProduction) return;

    const logFile = path.join(logsDir, `${level.toLowerCase()}.log`);
    const timestamp = this._formatTimestamp();
    const logEntry = `[${timestamp}] ${message}`;
    const fullEntry = data ? `${logEntry}\n${JSON.stringify(data, null, 2)}\n` : `${logEntry}\n`;

    try {
      fs.appendFileSync(logFile, fullEntry, 'utf8');
    } catch (err) {
      console.error('Failed to write to log file:', err.message);
    }
  }

  error(message, data = null) {
    if (this.currentLogLevel >= LOG_LEVELS.ERROR) {
      const formatted = this._formatMessage('ERROR', message, data);
      console.error(formatted);
      this._writeToFile('ERROR', message, data);
    }
  }

  warn(message, data = null) {
    if (this.currentLogLevel >= LOG_LEVELS.WARN) {
      const formatted = this._formatMessage('WARN', message, data);
      console.warn(formatted);
      this._writeToFile('WARN', message, data);
    }
  }

  info(message, data = null) {
    if (this.currentLogLevel >= LOG_LEVELS.INFO) {
      const formatted = this._formatMessage('INFO', message, data);
      console.log(formatted);
      this._writeToFile('INFO', message, data);
    }
  }

  debug(message, data = null) {
    if (this.currentLogLevel >= LOG_LEVELS.DEBUG) {
      const formatted = this._formatMessage('DEBUG', message, data);
      console.log(formatted);
      this._writeToFile('DEBUG', message, data);
    }
  }

  httpLog(req, res, duration) {
    const message = `${req.method} ${req.path} - ${res.statusCode} - ${duration}ms`;
    const data = {
      method: req.method,
      path: req.path,
      statusCode: res.statusCode,
      duration: `${duration}ms`,
      ip: req.ip,
      userAgent: req.get('user-agent'),
    };

    if (res.statusCode >= 400) {
      this.warn(message, data);
    } else {
      this.debug(message, data);
    }
  }
}

module.exports = new Logger();
