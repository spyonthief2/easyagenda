import { auth } from '@/lib/auth';
import { BookingService } from '@/services/BookingService';
import { UserService } from '@/services/UserService';
import { dateRangeSchema } from '@/lib/validations';
import {
  successResponse,
  errorResponse,
  unauthorizedResponse,
  forbiddenResponse,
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

  // Only admins can view statistics
  const user = await userService.getUserById(session.user.id);
  if (!user.canViewReports()) {
    return forbiddenResponse();
  }

  const { searchParams } = new URL(request.url);
  const validation = validateQueryParams(searchParams, dateRangeSchema);
  
  if (!validation.success) {
    return errorResponse(validation.errors, 422);
  }

  const { startDate, endDate } = validation.data;
  
  const result = await bookingService.getBookingStatistics(
    startDate ? new Date(startDate) : null,
    endDate ? new Date(endDate) : null
  );

  return successResponse(result);
});

