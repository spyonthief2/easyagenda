import { RateLimiterMemory } from 'rate-limiter-flexible';
import { NextResponse } from 'next/server';

// Create rate limiters for different endpoints
const rateLimiters = {
  // General API rate limiter: 100 requests per minute
  general: new RateLimiterMemory({
    keyGenerator: (req) => req.ip || 'anonymous',
    points: 100, // Number of requests
    duration: 60, // Per 60 seconds
  }),
  
  // Auth rate limiter: 5 login attempts per minute
  auth: new RateLimiterMemory({
    keyGenerator: (req) => req.ip || 'anonymous',
    points: 5,
    duration: 60,
  }),
  
  // Strict rate limiter for sensitive operations: 10 requests per minute
  strict: new RateLimiterMemory({
    keyGenerator: (req) => req.ip || 'anonymous',
    points: 10,
    duration: 60,
  }),
};

/**
 * Apply rate limiting to a request
 * @param {Request} request
 * @param {string} limiterType - Type of rate limiter to use
 * @returns {Promise<NextResponse|null>} - Returns error response if rate limited, null otherwise
 */
export async function applyRateLimit(request, limiterType = 'general') {
  // Skip rate limiting if disabled
  if (process.env.RATE_LIMIT_ENABLED === 'false') {
    return null;
  }

  const limiter = rateLimiters[limiterType];
  if (!limiter) {
    console.warn(`Unknown rate limiter type: ${limiterType}`);
    return null;
  }

  try {
    // Get client IP
    const ip = request.headers.get('x-forwarded-for') || 
               request.headers.get('x-real-ip') || 
               'anonymous';

    await limiter.consume(ip);
    return null; // No rate limit exceeded
  } catch (rateLimiterRes) {
    // Rate limit exceeded
    const remainingPoints = rateLimiterRes.remainingPoints || 0;
    const msBeforeNext = rateLimiterRes.msBeforeNext || 0;
    const totalHits = rateLimiterRes.totalHits || 0;

    const response = NextResponse.json(
      {
        success: false,
        errors: ['Muitas tentativas. Tente novamente mais tarde.'],
        rateLimitInfo: {
          limit: limiter.points,
          remaining: remainingPoints,
          resetTime: new Date(Date.now() + msBeforeNext).toISOString(),
          totalRequests: totalHits,
        },
      },
      { status: 429 }
    );

    // Add rate limit headers
    response.headers.set('X-RateLimit-Limit', limiter.points.toString());
    response.headers.set('X-RateLimit-Remaining', remainingPoints.toString());
    response.headers.set('X-RateLimit-Reset', new Date(Date.now() + msBeforeNext).toISOString());
    response.headers.set('Retry-After', Math.round(msBeforeNext / 1000).toString());

    return response;
  }
}

/**
 * Rate limit middleware wrapper for API routes
 * @param {Function} handler - API route handler
 * @param {string} [limiterType='general'] - Type of rate limiter to use
 * @returns {Function} - Wrapped handler with rate limiting
 */
export function withRateLimit(handler, limiterType = 'general') {
  return async (request, context) => {
    // Apply rate limiting
    const rateLimitResponse = await applyRateLimit(request, limiterType);
    if (rateLimitResponse) {
      return rateLimitResponse;
    }

    // Continue with original handler
    return handler(request, context);
  };
}

/**
 * Get rate limit info for a request without consuming points
 * @param {Request} request
 * @param {string} [limiterType='general']
 * @returns {Promise<Object>} - Rate limit information
 */
export async function getRateLimitInfo(request, limiterType = 'general') {
  const limiter = rateLimiters[limiterType];
  if (!limiter) {
    return null;
  }

  try {
    const ip = request.headers.get('x-forwarded-for') || 
               request.headers.get('x-real-ip') || 
               'anonymous';

    const resRateLimiter = await limiter.get(ip);
    
    if (resRateLimiter) {
      return {
        limit: limiter.points,
        remaining: resRateLimiter.remainingPoints,
        resetTime: new Date(Date.now() + resRateLimiter.msBeforeNext).toISOString(),
        totalRequests: resRateLimiter.totalHits,
      };
    }

    return {
      limit: limiter.points,
      remaining: limiter.points,
      resetTime: new Date(Date.now() + limiter.duration * 1000).toISOString(),
      totalRequests: 0,
    };
  } catch (error) {
    console.error('Error getting rate limit info:', error);
    return null;
  }
}

