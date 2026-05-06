const { logger } = require('./logger');

/**
 * Performance monitoring utility
 */
class Performance {
  constructor() {
    this.metrics = new Map();
  }

  /**
   * Start timing
   * @param {String} label - Metric label
   */
  start(label) {
    this.metrics.set(label, {
      startTime: Date.now(),
      startMemory: process.memoryUsage().heapUsed
    });
  }

  /**
   * End timing and log
   * @param {String} label - Metric label
   * @param {Object} metadata - Additional metadata
   */
  end(label, metadata = {}) {
    const metric = this.metrics.get(label);
    if (!metric) {
      logger.warn(`Performance metric not found: ${label}`);
      return;
    }

    const duration = Date.now() - metric.startTime;
    const memoryUsed = process.memoryUsage().heapUsed - metric.startMemory;
    const memoryMB = (memoryUsed / 1024 / 1024).toFixed(2);

    logger.info(`Performance [${label}]: ${duration}ms, Memory: ${memoryMB}MB`, metadata);

    this.metrics.delete(label);

    return { duration, memoryUsed };
  }

  /**
   * Measure function execution time
   * @param {Function} fn - Function to measure
   * @param {String} label - Metric label
   * @returns {*} Function result
   */
  async measure(fn, label) {
    this.start(label);
    try {
      const result = await fn();
      this.end(label);
      return result;
    } catch (error) {
      this.end(label, { error: error.message });
      throw error;
    }
  }

  /**
   * Get system metrics
   * @returns {Object} System metrics
   */
  getSystemMetrics() {
    const memory = process.memoryUsage();
    const cpuUsage = process.cpuUsage();

    return {
      memory: {
        heapUsed: (memory.heapUsed / 1024 / 1024).toFixed(2) + ' MB',
        heapTotal: (memory.heapTotal / 1024 / 1024).toFixed(2) + ' MB',
        external: (memory.external / 1024 / 1024).toFixed(2) + ' MB',
        rss: (memory.rss / 1024 / 1024).toFixed(2) + ' MB'
      },
      cpu: {
        user: (cpuUsage.user / 1000).toFixed(2) + ' ms',
        system: (cpuUsage.system / 1000).toFixed(2) + ' ms'
      },
      uptime: process.uptime().toFixed(2) + ' seconds',
      nodeVersion: process.version
    };
  }

  /**
   * Log system metrics
   */
  logSystemMetrics() {
    const metrics = this.getSystemMetrics();
    logger.info('System Metrics:', metrics);
  }

  /**
   * Monitor memory usage
   * @param {Number} threshold - Memory threshold in MB
   */
  monitorMemory(threshold = 500) {
    const memory = process.memoryUsage();
    const heapUsedMB = memory.heapUsed / 1024 / 1024;

    if (heapUsedMB > threshold) {
      logger.warn(`High memory usage: ${heapUsedMB.toFixed(2)}MB (threshold: ${threshold}MB)`);
    }
  }

  /**
   * Create performance middleware
   * @returns {Function} Express middleware
   */
  createMiddleware() {
    return (req, res, next) => {
      const start = Date.now();
      const startMemory = process.memoryUsage().heapUsed;

      res.on('finish', () => {
        const duration = Date.now() - start;
        const memoryUsed = process.memoryUsage().heapUsed - startMemory;

        // Log slow requests
        if (duration > 1000) {
          logger.warn(`Slow request: ${req.method} ${req.url} - ${duration}ms`);
        }

        // Log high memory usage
        if (memoryUsed > 10 * 1024 * 1024) { // 10MB
          logger.warn(`High memory request: ${req.method} ${req.url} - ${(memoryUsed / 1024 / 1024).toFixed(2)}MB`);
        }
      });

      next();
    };
  }
}

module.exports = new Performance();
