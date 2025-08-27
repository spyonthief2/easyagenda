/**
 * Structured logging utility
 */

const LOG_LEVELS = {
  ERROR: 0,
  WARN: 1,
  INFO: 2,
  DEBUG: 3,
};

const LOG_LEVEL = LOG_LEVELS[process.env.LOG_LEVEL?.toUpperCase()] ?? LOG_LEVELS.INFO;

/**
 * Create a structured log entry
 * @param {string} level - Log level
 * @param {string} message - Log message
 * @param {Object} meta - Additional metadata
 * @returns {Object}
 */
function createLogEntry(level, message, meta = {}) {
  return {
    timestamp: new Date().toISOString(),
    level,
    message,
    ...meta,
    environment: process.env.NODE_ENV || 'development',
    service: 'easyagenda',
  };
}

/**
 * Log to console with structured format
 * @param {Object} logEntry
 */
function logToConsole(logEntry) {
  const { level, message, timestamp, ...meta } = logEntry;
  
  if (process.env.NODE_ENV === 'development') {
    // Pretty print for development
    console.log(`[${timestamp}] ${level.toUpperCase()}: ${message}`);
    if (Object.keys(meta).length > 0) {
      console.log('Meta:', JSON.stringify(meta, null, 2));
    }
  } else {
    // JSON format for production
    console.log(JSON.stringify(logEntry));
  }
}

/**
 * Logger class
 */
class Logger {
  constructor(context = {}) {
    this.context = context;
  }

  /**
   * Create child logger with additional context
   * @param {Object} additionalContext
   * @returns {Logger}
   */
  child(additionalContext) {
    return new Logger({ ...this.context, ...additionalContext });
  }

  /**
   * Log error message
   * @param {string} message
   * @param {Object} meta
   */
  error(message, meta = {}) {
    if (LOG_LEVEL >= LOG_LEVELS.ERROR) {
      const logEntry = createLogEntry('error', message, { ...this.context, ...meta });
      logToConsole(logEntry);
      
      // Send to external logging service in production
      if (process.env.NODE_ENV === 'production') {
        this.sendToExternalService(logEntry);
      }
    }
  }

  /**
   * Log warning message
   * @param {string} message
   * @param {Object} meta
   */
  warn(message, meta = {}) {
    if (LOG_LEVEL >= LOG_LEVELS.WARN) {
      const logEntry = createLogEntry('warn', message, { ...this.context, ...meta });
      logToConsole(logEntry);
    }
  }

  /**
   * Log info message
   * @param {string} message
   * @param {Object} meta
   */
  info(message, meta = {}) {
    if (LOG_LEVEL >= LOG_LEVELS.INFO) {
      const logEntry = createLogEntry('info', message, { ...this.context, ...meta });
      logToConsole(logEntry);
    }
  }

  /**
   * Log debug message
   * @param {string} message
   * @param {Object} meta
   */
  debug(message, meta = {}) {
    if (LOG_LEVEL >= LOG_LEVELS.DEBUG) {
      const logEntry = createLogEntry('debug', message, { ...this.context, ...meta });
      logToConsole(logEntry);
    }
  }

  /**
   * Log API request
   * @param {Request} request
   * @param {Object} meta
   */
  logRequest(request, meta = {}) {
    this.info('API Request', {
      method: request.method,
      url: request.url,
      userAgent: request.headers.get('user-agent'),
      ip: request.headers.get('x-forwarded-for') || request.headers.get('x-real-ip'),
      ...meta,
    });
  }

  /**
   * Log API response
   * @param {Request} request
   * @param {Response} response
   * @param {number} duration
   * @param {Object} meta
   */
  logResponse(request, response, duration, meta = {}) {
    this.info('API Response', {
      method: request.method,
      url: request.url,
      status: response.status,
      duration: `${duration}ms`,
      ...meta,
    });
  }

  /**
   * Log authentication events
   * @param {string} event
   * @param {Object} meta
   */
  logAuth(event, meta = {}) {
    this.info('Auth Event', {
      event,
      ...meta,
    });
  }

  /**
   * Log database operations
   * @param {string} operation
   * @param {string} table
   * @param {Object} meta
   */
  logDatabase(operation, table, meta = {}) {
    this.debug('Database Operation', {
      operation,
      table,
      ...meta,
    });
  }

  /**
   * Log security events
   * @param {string} event
   * @param {Object} meta
   */
  logSecurity(event, meta = {}) {
    this.warn('Security Event', {
      event,
      ...meta,
    });
  }

  /**
   * Log business events
   * @param {string} event
   * @param {Object} meta
   */
  logBusiness(event, meta = {}) {
    this.info('Business Event', {
      event,
      ...meta,
    });
  }

  /**
   * Send logs to external service (placeholder)
   * @param {Object} logEntry
   */
  async sendToExternalService(logEntry) {
    // In a real application, you would send logs to services like:
    // - Vercel Analytics
    // - Sentry
    // - LogRocket
    // - DataDog
    // - New Relic
    // etc.
    
    try {
      // Example: Send to a webhook or logging service
      if (process.env.LOG_WEBHOOK_URL) {
        await fetch(process.env.LOG_WEBHOOK_URL, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(logEntry),
        });
      }
    } catch (error) {
      // Fail silently to avoid logging loops
      console.error('Failed to send log to external service:', error.message);
    }
  }
}

// Create default logger instance
const logger = new Logger();

/**
 * Middleware to log API requests and responses
 * @param {Function} handler
 * @returns {Function}
 */
export function withLogging(handler) {
  return async (request, context) => {
    const startTime = Date.now();
    const requestId = crypto.randomUUID();
    
    const requestLogger = logger.child({ requestId });
    
    // Log incoming request
    requestLogger.logRequest(request);
    
    try {
      const response = await handler(request, context);
      const duration = Date.now() - startTime;
      
      // Log successful response
      requestLogger.logResponse(request, response, duration);
      
      return response;
    } catch (error) {
      const duration = Date.now() - startTime;
      
      // Log error
      requestLogger.error('API Error', {
        error: error.message,
        stack: error.stack,
        duration: `${duration}ms`,
      });
      
      throw error;
    }
  };
}

/**
 * Log performance metrics
 * @param {string} operation
 * @param {Function} fn
 * @returns {any}
 */
export async function logPerformance(operation, fn) {
  const startTime = Date.now();
  
  try {
    const result = await fn();
    const duration = Date.now() - startTime;
    
    logger.debug('Performance Metric', {
      operation,
      duration: `${duration}ms`,
      success: true,
    });
    
    return result;
  } catch (error) {
    const duration = Date.now() - startTime;
    
    logger.error('Performance Metric', {
      operation,
      duration: `${duration}ms`,
      success: false,
      error: error.message,
    });
    
    throw error;
  }
}

export { logger };
export default logger;

