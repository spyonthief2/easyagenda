import { auth } from '@/lib/auth';
import { BookingService } from '@/services/BookingService';
import { availabilitySchema } from '@/lib/validations';
import {
  successResponse,
  errorResponse,
  unauthorizedResponse,
  validateQueryParams,
  withErrorHandling,
} from '@/lib/api-response';

const bookingService = new BookingService();

export const GET = withErrorHandling(async (request) => {
  const session = await auth();
  
  if (!session) {
    return unauthorizedResponse();
  }

  const { searchParams } = new URL(request.url);
  const validation = validateQueryParams(searchParams, availabilitySchema);
  
  if (!validation.success) {
    return errorResponse(validation.errors, 422);
  }

  const { roomId, startTime, endTime, excludeBookingId } = validation.data;
  
  const result = await bookingService.checkRoomAvailability(
    roomId,
    new Date(startTime),
    new Date(endTime),
    excludeBookingId
  );

  return successResponse(result);
});

