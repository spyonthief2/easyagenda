import { NextResponse } from 'next/server';

/**
 * Security headers middleware
 * @param {Request} request
 * @returns {NextResponse}
 */
export function securityHeaders(request) {
  const response = NextResponse.next();

  // Content Security Policy
  const csp = [
    "default-src 'self'",
    "script-src 'self' 'unsafe-eval' 'unsafe-inline' https://vercel.live",
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    "font-src 'self' https://fonts.gstatic.com",
    "img-src 'self' data: https: blob:",
    "connect-src 'self' https://api.vercel.com https://*.turso.io wss://*.turso.io",
    "frame-src 'self' https://vercel.live",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
    "upgrade-insecure-requests"
  ].join('; ');

  response.headers.set('Content-Security-Policy', csp);

  // Security headers
  response.headers.set('X-Frame-Options', 'DENY');
  response.headers.set('X-Content-Type-Options', 'nosniff');
  response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  response.headers.set('X-XSS-Protection', '1; mode=block');
  response.headers.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');

  // HSTS (only in production)
  if (process.env.NODE_ENV === 'production') {
    response.headers.set('Strict-Transport-Security', 'max-age=31536000; includeSubDomains; preload');
  }

  return response;
}

/**
 * CORS headers for API routes
 * @param {Request} request
 * @param {NextResponse} response
 * @returns {NextResponse}
 */
export function corsHeaders(request, response) {
  const origin = request.headers.get('origin');
  const allowedOrigins = [
    'http://localhost:3000',
    'https://localhost:3000',
    process.env.NEXTAUTH_URL,
    process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : null,
  ].filter(Boolean);

  if (origin && allowedOrigins.includes(origin)) {
    response.headers.set('Access-Control-Allow-Origin', origin);
  }

  response.headers.set('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  response.headers.set('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Requested-With');
  response.headers.set('Access-Control-Allow-Credentials', 'true');
  response.headers.set('Access-Control-Max-Age', '86400');

  return response;
}

/**
 * CSRF protection middleware
 * @param {Request} request
 * @returns {NextResponse|null}
 */
export function csrfProtection(request) {
  const { method, headers } = request;
  
  // Skip CSRF for safe methods
  if (['GET', 'HEAD', 'OPTIONS'].includes(method)) {
    return null;
  }

  // Skip CSRF for API auth routes (handled by NextAuth)
  if (request.nextUrl.pathname.startsWith('/api/auth/')) {
    return null;
  }

  // Check for CSRF token in headers
  const csrfToken = headers.get('x-csrf-token') || headers.get('x-requested-with');
  
  if (!csrfToken) {
    return NextResponse.json(
      { 
        success: false, 
        errors: ['CSRF token missing. Include X-CSRF-Token or X-Requested-With header.'] 
      },
      { status: 403 }
    );
  }

  return null;
}

/**
 * Input sanitization
 * @param {any} input
 * @returns {any}
 */
export function sanitizeInput(input) {
  if (typeof input === 'string') {
    // Remove potentially dangerous characters
    return input
      .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
      .replace(/<iframe\b[^<]*(?:(?!<\/iframe>)<[^<]*)*<\/iframe>/gi, '')
      .replace(/javascript:/gi, '')
      .replace(/on\w+\s*=/gi, '')
      .trim();
  }

  if (Array.isArray(input)) {
    return input.map(sanitizeInput);
  }

  if (input && typeof input === 'object') {
    const sanitized = {};
    for (const [key, value] of Object.entries(input)) {
      sanitized[key] = sanitizeInput(value);
    }
    return sanitized;
  }

  return input;
}

/**
 * Validate request size
 * @param {Request} request
 * @param {number} maxSize - Maximum size in bytes
 * @returns {NextResponse|null}
 */
export function validateRequestSize(request, maxSize = 10 * 1024 * 1024) { // 10MB default
  const contentLength = request.headers.get('content-length');
  
  if (contentLength && parseInt(contentLength) > maxSize) {
    return NextResponse.json(
      { 
        success: false, 
        errors: ['Request too large'] 
      },
      { status: 413 }
    );
  }

  return null;
}

/**
 * IP whitelist/blacklist
 * @param {Request} request
 * @param {Object} options
 * @returns {NextResponse|null}
 */
export function ipFilter(request, options = {}) {
  const { whitelist = [], blacklist = [] } = options;
  
  const ip = request.headers.get('x-forwarded-for') || 
             request.headers.get('x-real-ip') || 
             'unknown';

  // Check blacklist first
  if (blacklist.length > 0 && blacklist.includes(ip)) {
    return NextResponse.json(
      { 
        success: false, 
        errors: ['Access denied'] 
      },
      { status: 403 }
    );
  }

  // Check whitelist if configured
  if (whitelist.length > 0 && !whitelist.includes(ip)) {
    return NextResponse.json(
      { 
        success: false, 
        errors: ['Access denied'] 
      },
      { status: 403 }
    );
  }

  return null;
}

/**
 * Security middleware wrapper for API routes
 * @param {Function} handler - API route handler
 * @param {Object} options - Security options
 * @returns {Function}
 */
export function withSecurity(handler, options = {}) {
  return async (request, context) => {
    // Apply security checks
    const securityChecks = [
      () => validateRequestSize(request, options.maxRequestSize),
      () => csrfProtection(request),
      () => ipFilter(request, options.ipFilter),
    ];

    for (const check of securityChecks) {
      const result = check();
      if (result) {
        return result;
      }
    }

    // Sanitize request body if present
    if (request.body && options.sanitizeInput !== false) {
      try {
        const body = await request.json();
        const sanitizedBody = sanitizeInput(body);
        
        // Create new request with sanitized body
        const sanitizedRequest = new Request(request.url, {
          method: request.method,
          headers: request.headers,
          body: JSON.stringify(sanitizedBody),
        });

        return handler(sanitizedRequest, context);
      } catch (error) {
        // If body parsing fails, continue with original request
        return handler(request, context);
      }
    }

    return handler(request, context);
  };
}

