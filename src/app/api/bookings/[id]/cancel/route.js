import { auth } from '@/lib/auth';
import { BookingService } from '@/services/BookingService';
import { UserService } from '@/services/UserService';
import {
  successResponse,
  errorResponse,
  unauthorizedResponse,
  withErrorHandling,
} from '@/lib/api-response';

const bookingService = new BookingService();
const userService = new UserService();

export const POST = withErrorHandling(async (request, { params }) => {
  const session = await auth();
  
  if (!session) {
    return unauthorizedResponse();
  }

  const { id } = params;
  const user = await userService.getUserById(session.user.id);
  const result = await bookingService.cancelBooking(id, user);
  
  if (!result.success) {
    return errorResponse(result.errors);
  }

  return successResponse(result.data, 'Agendamento cancelado com sucesso');
});

