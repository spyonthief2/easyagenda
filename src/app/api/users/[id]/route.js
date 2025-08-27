import { auth } from '@/lib/auth';
import { UserService } from '@/services/UserService';
import { updateUserSchema } from '@/lib/validations';
import {
  successResponse,
  errorResponse,
  unauthorizedResponse,
  forbiddenResponse,
  notFoundResponse,
  validateRequestBody,
  withErrorHandling,
} from '@/lib/api-response';

const userService = new UserService();

export const GET = withErrorHandling(async (request, { params }) => {
  const session = await auth();
  
  if (!session) {
    return unauthorizedResponse();
  }

  const { id } = params;
  
  // Users can only view their own profile, admins can view any
  if (session.user.id !== id && session.user.role !== 'admin') {
    return forbiddenResponse();
  }

  const user = await userService.getUserById(id);
  
  if (!user) {
    return notFoundResponse('Usuário não encontrado');
  }

  return successResponse(user.toSafeObject());
});

export const PUT = withErrorHandling(async (request, { params }) => {
  const session = await auth();
  
  if (!session) {
    return unauthorizedResponse();
  }

  const { id } = params;
  
  // Users can only update their own profile, admins can update any
  if (session.user.id !== id && session.user.role !== 'admin') {
    return forbiddenResponse();
  }

  const body = await request.json();
  const validation = validateRequestBody(body, updateUserSchema);
  
  if (!validation.success) {
    return errorResponse(validation.errors, 422);
  }

  // Non-admins cannot change role or isActive
  if (session.user.role !== 'admin') {
    delete validation.data.role;
    delete validation.data.isActive;
  }

  const result = await userService.updateUser(id, validation.data);
  
  if (!result.success) {
    return errorResponse(result.errors);
  }

  return successResponse(result.data.toSafeObject(), 'Usuário atualizado com sucesso');
});

export const DELETE = withErrorHandling(async (request, { params }) => {
  const session = await auth();
  
  if (!session) {
    return unauthorizedResponse();
  }

  // Only admins can delete users
  if (session.user.role !== 'admin') {
    return forbiddenResponse();
  }

  const { id } = params;
  
  // Prevent self-deletion
  if (session.user.id === id) {
    return errorResponse('Não é possível excluir sua própria conta');
  }

  const result = await userService.deleteUser(id);
  
  if (!result.success) {
    return errorResponse(result.errors);
  }

  return successResponse(null, 'Usuário excluído com sucesso');
});

