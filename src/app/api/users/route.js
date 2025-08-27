import { auth } from '@/lib/auth';
import { UserService } from '@/services/UserService';
import { createUserSchema, paginationSchema } from '@/lib/validations';
import {
  successResponse,
  errorResponse,
  unauthorizedResponse,
  forbiddenResponse,
  validateRequestBody,
  validateQueryParams,
  withErrorHandling,
} from '@/lib/api-response';

const userService = new UserService();

export const GET = withErrorHandling(async (request) => {
  const session = await auth();
  
  if (!session) {
    return unauthorizedResponse();
  }

  // Only admins can list all users
  if (session.user.role !== 'admin') {
    return forbiddenResponse();
  }

  const { searchParams } = new URL(request.url);
  const validation = validateQueryParams(searchParams, paginationSchema);
  
  if (!validation.success) {
    return errorResponse(validation.errors, 422);
  }

  const result = await userService.getUsers(validation.data);
  return successResponse(result);
});

export const POST = withErrorHandling(async (request) => {
  const session = await auth();
  
  if (!session) {
    return unauthorizedResponse();
  }

  // Only admins can create users
  if (session.user.role !== 'admin') {
    return forbiddenResponse();
  }

  const body = await request.json();
  const validation = validateRequestBody(body, createUserSchema);
  
  if (!validation.success) {
    return errorResponse(validation.errors, 422);
  }

  const result = await userService.createUser(validation.data);
  
  if (!result.success) {
    return errorResponse(result.errors);
  }

  return successResponse(result.data, 'Usuário criado com sucesso', 201);
});

