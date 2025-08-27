import { auth } from '@/lib/auth';
import { BookingService } from '@/services/BookingService';
import { UserService } from '@/services/UserService';
import { createBookingSchema, paginationSchema, dateRangeSchema } from '@/lib/validations';
import {
  successResponse,
  errorResponse,
  unauthorizedResponse,
  validateRequestBody,
  validateQueryParams,
  withErrorHandling,
} from '@/lib/api-response';

const bookingService = new BookingService();
const userService = new UserService();

export const GET = withErrorHandling(async (request) => {
  const session = await auth();
  
  if (!session) {
    return unauthorizedResponse();
  }

  const { searchParams } = new URL(request.url);
  
  // Validate pagination parameters
  const paginationValidation = validateQueryParams(searchParams, paginationSchema);
  if (!paginationValidation.success) {
    return errorResponse(paginationValidation.errors, 422);
  }

  // Validate date range parameters
  const dateRangeValidation = validateQueryParams(searchParams, dateRangeSchema);
  if (!dateRangeValidation.success) {
    return errorResponse(dateRangeValidation.errors, 422);
  }

  const params = {
    ...paginationValidation.data,
    ...dateRangeValidation.data,
  };

  // Add additional filters from query params
  if (searchParams.get('userId')) {
    params.userId = searchParams.get('userId');
  }
  
  if (searchParams.get('roomId')) {
    params.roomId = searchParams.get('roomId');
  }
  
  if (searchParams.get('status')) {
    params.status = searchParams.get('status');
  }

  // Non-admin users can only see their own bookings unless they can manage bookings
  const user = await userService.getUserById(session.user.id);
  if (!user.canManageBookings() && !params.userId) {
    params.userId = session.user.id;
  }

  const result = await bookingService.getBookings(params);
  return successResponse(result);
});

export const POST = withErrorHandling(async (request) => {
  const session = await auth();
  
  if (!session) {
    return unauthorizedResponse();
  }

  const body = await request.json();
  const validation = validateRequestBody(body, createBookingSchema);
  
  if (!validation.success) {
    return errorResponse(validation.errors, 422);
  }

  // Convert string dates to Date objects
  const bookingData = {
    ...validation.data,
    startTime: new Date(validation.data.startTime),
    endTime: new Date(validation.data.endTime),
  };

  const user = await userService.getUserById(session.user.id);
  const result = await bookingService.createBooking(bookingData, user);
  
  if (!result.success) {
    return errorResponse(result.errors);
  }

  return successResponse(result.data, 'Agendamento criado com sucesso', 201);
});

