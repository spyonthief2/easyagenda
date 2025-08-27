import { auth } from '@/lib/auth';
import { BookingService } from '@/services/BookingService';
import { UserService } from '@/services/UserService';
import { updateBookingSchema } from '@/lib/validations';
import {
  successResponse,
  errorResponse,
  unauthorizedResponse,
  forbiddenResponse,
  notFoundResponse,
  validateRequestBody,
  withErrorHandling,
} from '@/lib/api-response';

const bookingService = new BookingService();
const userService = new UserService();

export const GET = withErrorHandling(async (request, { params }) => {
  const session = await auth();
  
  if (!session) {
    return unauthorizedResponse();
  }

  const { id } = params;
  const booking = await bookingService.getBookingById(id);
  
  if (!booking) {
    return notFoundResponse('Agendamento não encontrado');
  }

  // Check if user can view this booking
  const user = await userService.getUserById(session.user.id);
  if (!user.canManageBookings() && booking.userId !== session.user.id) {
    return forbiddenResponse();
  }

  return successResponse(booking);
});

export const PUT = withErrorHandling(async (request, { params }) => {
  const session = await auth();
  
  if (!session) {
    return unauthorizedResponse();
  }

  const { id } = params;
  const body = await request.json();
  const validation = validateRequestBody(body, updateBookingSchema);
  
  if (!validation.success) {
    return errorResponse(validation.errors, 422);
  }

  // Convert string dates to Date objects if provided
  const updateData = { ...validation.data };
  if (updateData.startTime) {
    updateData.startTime = new Date(updateData.startTime);
  }
  if (updateData.endTime) {
    updateData.endTime = new Date(updateData.endTime);
  }

  const user = await userService.getUserById(session.user.id);
  const result = await bookingService.updateBooking(id, updateData, user);
  
  if (!result.success) {
    return errorResponse(result.errors);
  }

  return successResponse(result.data, 'Agendamento atualizado com sucesso');
});

export const DELETE = withErrorHandling(async (request, { params }) => {
  const session = await auth();
  
  if (!session) {
    return unauthorizedResponse();
  }

  const { id } = params;
  const user = await userService.getUserById(session.user.id);
  const result = await bookingService.deleteBooking(id, user);
  
  if (!result.success) {
    return errorResponse(result.errors);
  }

  return successResponse(null, 'Agendamento excluído com sucesso');
});

