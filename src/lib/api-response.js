import { NextResponse } from 'next/server';

/**
 * Create a success API response
 * @param {any} data - Response data
 * @param {string} [message] - Success message
 * @param {number} [status=200] - HTTP status code
 * @returns {NextResponse}
 */
export function successResponse(data, message = null, status = 200) {
  return NextResponse.json(
    {
      success: true,
      data,
      message,
    },
    { status }
  );
}

/**
 * Create an error API response
 * @param {string|Array<string>} errors - Error message(s)
 * @param {number} [status=400] - HTTP status code
 * @param {any} [data] - Additional error data
 * @returns {NextResponse}
 */
export function errorResponse(errors, status = 400, data = null) {
  const errorArray = Array.isArray(errors) ? errors : [errors];
  
  return NextResponse.json(
    {
      success: false,
      errors: errorArray,
      data,
    },
    { status }
  );
}

/**
 * Create a validation error response
 * @param {Array<string>} errors - Validation error messages
 * @returns {NextResponse}
 */
export function validationErrorResponse(errors) {
  return errorResponse(errors, 422);
}

/**
 * Create an unauthorized response
 * @param {string} [message='Não autorizado'] - Error message
 * @returns {NextResponse}
 */
export function unauthorizedResponse(message = 'Não autorizado') {
  return errorResponse(message, 401);
}

/**
 * Create a forbidden response
 * @param {string} [message='Acesso negado'] - Error message
 * @returns {NextResponse}
 */
export function forbiddenResponse(message = 'Acesso negado') {
  return errorResponse(message, 403);
}

/**
 * Create a not found response
 * @param {string} [message='Recurso não encontrado'] - Error message
 * @returns {NextResponse}
 */
export function notFoundResponse(message = 'Recurso não encontrado') {
  return errorResponse(message, 404);
}

/**
 * Create an internal server error response
 * @param {string} [message='Erro interno do servidor'] - Error message
 * @returns {NextResponse}
 */
export function internalServerErrorResponse(message = 'Erro interno do servidor') {
  return errorResponse(message, 500);
}

/**
 * Create a paginated response
 * @param {Object} paginatedData - Paginated data from repository
 * @param {string} [message] - Success message
 * @returns {NextResponse}
 */
export function paginatedResponse(paginatedData, message = null) {
  return successResponse(paginatedData, message);
}

/**
 * Handle async API route with error catching
 * @param {Function} handler - Async handler function
 * @returns {Function} - Wrapped handler
 */
/**
 * Higher-order function to wrap API handlers with error handling
 * @param {(...args: any[]) => Promise<Response>} handler - API route handler
 * @returns {(...args: any[]) => Promise<Response>} - Wrapped handler
 */
export function withErrorHandling(handler) {
  return async (...args) => {
    try {
      return await handler(...args);
    } catch (error) {
      console.error('API Error:', error);
      
      // Handle specific error types
      if (error.name === 'ValidationError') {
        return validationErrorResponse(error.message);
      }
      
      if (error.name === 'UnauthorizedError') {
        return unauthorizedResponse(error.message);
      }
      
      if (error.name === 'ForbiddenError') {
        return forbiddenResponse(error.message);
      }
      
      if (error.name === 'NotFoundError') {
        return notFoundResponse(error.message);
      }
      
      // Default to internal server error
      return internalServerErrorResponse();
    }
  };
}

/**
 * Validate request body against schema
 * @param {Object} body - Request body
 * @param {Object} schema - Zod schema
 * @returns {Object} - Validation result
 */
export function validateRequestBody(body, schema) {
  try {
    const validatedData = schema.parse(body);
    return { success: true, data: validatedData };
  } catch (error) {
    const errors = error.errors?.map(err => err.message) || ['Dados inválidos'];
    return { success: false, errors };
  }
}

/**
 * Validate query parameters against schema
 * @param {URLSearchParams} searchParams - URL search parameters
 * @param {Object} schema - Zod schema
 * @returns {Object} - Validation result
 */
export function validateQueryParams(searchParams, schema) {
  try {
    const params = Object.fromEntries(searchParams.entries());
    const validatedData = schema.parse(params);
    return { success: true, data: validatedData };
  } catch (error) {
    const errors = error.errors?.map(err => err.message) || ['Parâmetros inválidos'];
    return { success: false, errors };
  }
}

