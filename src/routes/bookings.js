import { Router } from 'express';
import { BookingController } from '../controllers/bookingController.js';
import { validateBody, validateQuery, validateParams } from '../middleware/validation.js';
import { authenticateToken } from '../middleware/auth.js';
import { createBookingSchema, updateBookingSchema, paginationSchema, dateRangeSchema } from '../utils/validation.js';
import { z } from 'zod';

const router = Router();

const idSchema = z.object({
  id: z.string().min(1, 'ID é obrigatório')
});

const bookingQuerySchema = paginationSchema.merge(dateRangeSchema);

// All routes require authentication
router.use(authenticateToken);

// Get all bookings (filtered by user role)
router.get('/', validateQuery(bookingQuerySchema), BookingController.getAllBookings);

// Get booking by ID
router.get('/:id', validateParams(idSchema), BookingController.getBookingById);

// Create booking
router.post('/', validateBody(createBookingSchema), BookingController.createBooking);

// Update booking
router.put('/:id', validateParams(idSchema), validateBody(updateBookingSchema), BookingController.updateBooking);

// Delete booking (cancel)
router.delete('/:id', validateParams(idSchema), BookingController.deleteBooking);

export default router;

