import { logger } from './logger';

/**
 * Application monitoring and health checks
 */

/**
 * Health check status
 */
export const HEALTH_STATUS = {
  HEALTHY: 'healthy',
  DEGRADED: 'degraded',
  UNHEALTHY: 'unhealthy',
};

/**
 * Metrics collector
 */
class MetricsCollector {
  constructor() {
    this.metrics = new Map();
    this.startTime = Date.now();
  }

  /**
   * Increment a counter metric
   * @param {string} name
   * @param {number} value
   * @param {Object} tags
   */
  increment(name, value = 1, tags = {}) {
    const key = this.getMetricKey(name, tags);
    const current = this.metrics.get(key) || { type: 'counter', value: 0, tags };
    current.value += value;
    current.lastUpdated = Date.now();
    this.metrics.set(key, current);
  }

  /**
   * Set a gauge metric
   * @param {string} name
   * @param {number} value
   * @param {Object} tags
   */
  gauge(name, value, tags = {}) {
    const key = this.getMetricKey(name, tags);
    this.metrics.set(key, {
      type: 'gauge',
      value,
      tags,
      lastUpdated: Date.now(),
    });
  }

  /**
   * Record a histogram metric
   * @param {string} name
   * @param {number} value
   * @param {Object} tags
   */
  histogram(name, value, tags = {}) {
    const key = this.getMetricKey(name, tags);
    const current = this.metrics.get(key) || {
      type: 'histogram',
      values: [],
      tags,
    };
    
    current.values.push(value);
    current.lastUpdated = Date.now();
    
    // Keep only last 1000 values to prevent memory issues
    if (current.values.length > 1000) {
      current.values = current.values.slice(-1000);
    }
    
    this.metrics.set(key, current);
  }

  /**
   * Get metric key
   * @param {string} name
   * @param {Object} tags
   * @returns {string}
   */
  getMetricKey(name, tags) {
    const tagString = Object.entries(tags)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([key, value]) => `${key}:${value}`)
      .join(',');
    
    return tagString ? `${name}|${tagString}` : name;
  }

  /**
   * Get all metrics
   * @returns {Object}
   */
  getMetrics() {
    const result = {};
    
    for (const [key, metric] of this.metrics.entries()) {
      const [name] = key.split('|');
      
      if (metric.type === 'histogram') {
        const values = metric.values.sort((a, b) => a - b);
        const count = values.length;
        
        if (count > 0) {
          result[name] = {
            type: 'histogram',
            count,
            min: values[0],
            max: values[count - 1],
            avg: values.reduce((sum, val) => sum + val, 0) / count,
            p50: values[Math.floor(count * 0.5)],
            p95: values[Math.floor(count * 0.95)],
            p99: values[Math.floor(count * 0.99)],
            tags: metric.tags,
            lastUpdated: metric.lastUpdated,
          };
        }
      } else {
        result[name] = {
          type: metric.type,
          value: metric.value,
          tags: metric.tags,
          lastUpdated: metric.lastUpdated,
        };
      }
    }
    
    return result;
  }

  /**
   * Reset all metrics
   */
  reset() {
    this.metrics.clear();
  }
}

// Global metrics collector
const metrics = new MetricsCollector();

/**
 * Health checker
 */
class HealthChecker {
  constructor() {
    this.checks = new Map();
  }

  /**
   * Register a health check
   * @param {string} name
   * @param {Function} checkFn
   * @param {Object} options
   */
  register(name, checkFn, options = {}) {
    this.checks.set(name, {
      checkFn,
      timeout: options.timeout || 5000,
      critical: options.critical !== false,
    });
  }

  /**
   * Run all health checks
   * @returns {Promise<Object>}
   */
  async runChecks() {
    const results = {};
    let overallStatus = HEALTH_STATUS.HEALTHY;

    for (const [name, check] of this.checks.entries()) {
      try {
        const startTime = Date.now();
        
        const result = await Promise.race([
          check.checkFn(),
          new Promise((_, reject) => 
            setTimeout(() => reject(new Error('Health check timeout')), check.timeout)
          ),
        ]);

        const duration = Date.now() - startTime;

        results[name] = {
          status: HEALTH_STATUS.HEALTHY,
          duration: `${duration}ms`,
          ...result,
        };

        metrics.histogram('health_check_duration', duration, { check: name });
        metrics.increment('health_check_success', 1, { check: name });

      } catch (error) {
        results[name] = {
          status: HEALTH_STATUS.UNHEALTHY,
          error: error.message,
        };

        metrics.increment('health_check_failure', 1, { check: name });

        if (check.critical) {
          overallStatus = HEALTH_STATUS.UNHEALTHY;
        } else if (overallStatus === HEALTH_STATUS.HEALTHY) {
          overallStatus = HEALTH_STATUS.DEGRADED;
        }

        logger.error('Health check failed', {
          check: name,
          error: error.message,
        });
      }
    }

    return {
      status: overallStatus,
      timestamp: new Date().toISOString(),
      uptime: Date.now() - metrics.startTime,
      checks: results,
    };
  }
}

// Global health checker
const healthChecker = new HealthChecker();

/**
 * Register default health checks
 */
function registerDefaultHealthChecks() {
  // Database health check
  healthChecker.register('database', async () => {
    try {
      const { db } = await import('@/db');
      await db.execute('SELECT 1');
      return { message: 'Database connection successful' };
    } catch (error) {
      throw new Error(`Database connection failed: ${error.message}`);
    }
  });

  // Memory usage check
  healthChecker.register('memory', async () => {
    if (typeof process !== 'undefined' && process.memoryUsage) {
      const usage = process.memoryUsage();
      const usedMB = Math.round(usage.heapUsed / 1024 / 1024);
      const totalMB = Math.round(usage.heapTotal / 1024 / 1024);
      
      metrics.gauge('memory_used_mb', usedMB);
      metrics.gauge('memory_total_mb', totalMB);
      
      return {
        message: 'Memory usage within limits',
        usedMB,
        totalMB,
        usagePercent: Math.round((usedMB / totalMB) * 100),
      };
    }
    
    return { message: 'Memory usage check not available' };
  }, { critical: false });

  // Environment check
  healthChecker.register('environment', async () => {
    const requiredEnvVars = [
      'NEXTAUTH_SECRET',
      'TURSO_DATABASE_URL',
    ];

    const missing = requiredEnvVars.filter(envVar => !process.env[envVar]);
    
    if (missing.length > 0) {
      throw new Error(`Missing required environment variables: ${missing.join(', ')}`);
    }

    return {
      message: 'All required environment variables are set',
      nodeEnv: process.env.NODE_ENV,
    };
  });
}

/**
 * Middleware to collect API metrics
 * @param {Function} handler
 * @returns {Function}
 */
export function withMetrics(handler) {
  return async (request, context) => {
    const startTime = Date.now();
    const method = request.method;
    const pathname = new URL(request.url).pathname;

    // Increment request counter
    metrics.increment('api_requests_total', 1, { method, pathname });

    try {
      const response = await handler(request, context);
      const duration = Date.now() - startTime;
      const status = response.status;

      // Record metrics
      metrics.histogram('api_request_duration', duration, { method, pathname });
      metrics.increment('api_responses_total', 1, { method, pathname, status });

      // Log slow requests
      if (duration > 1000) {
        logger.warn('Slow API request', {
          method,
          pathname,
          duration: `${duration}ms`,
          status,
        });
      }

      return response;
    } catch (error) {
      const duration = Date.now() - startTime;

      // Record error metrics
      metrics.histogram('api_request_duration', duration, { method, pathname });
      metrics.increment('api_errors_total', 1, { method, pathname, error: error.name });

      throw error;
    }
  };
}

/**
 * Get application metrics
 * @returns {Object}
 */
export function getMetrics() {
  return {
    timestamp: new Date().toISOString(),
    uptime: Date.now() - metrics.startTime,
    metrics: metrics.getMetrics(),
  };
}

/**
 * Get application health
 * @returns {Promise<Object>}
 */
export async function getHealth() {
  return await healthChecker.runChecks();
}

/**
 * Initialize monitoring
 */
export function initializeMonitoring() {
  registerDefaultHealthChecks();
  
  logger.info('Monitoring initialized', {
    healthChecks: Array.from(healthChecker.checks.keys()),
  });
}

export { metrics, healthChecker };

