import { BookingService } from '../services/bookingService.js';

export class BookingController {
  static async getAllBookings(req, res, next) {
    try {
      const { page, limit } = req.query;
      const { startDate, endDate } = req.query;
      
      // Regular users can only see their own bookings, admins can see all
      const userId = req.user.role === 'admin' ? null : req.user.id;
      
      const bookings = await BookingService.getAllBookings(page, limit, userId, startDate, endDate);
      
      res.json({
        success: true,
        data: bookings,
        pagination: {
          page,
          limit,
          total: bookings.length
        }
      });
    } catch (error) {
      next(error);
    }
  }

  static async getBookingById(req, res, next) {
    try {
      const { id } = req.params;
      const booking = await BookingService.getBookingById(id);
      
      // Check permissions (user can only see their own bookings, admin can see any)
      if (req.user.role !== 'admin' && booking.user.id !== req.user.id) {
        return res.status(403).json({
          success: false,
          message: 'Você não tem permissão para visualizar este agendamento'
        });
      }
      
      res.json({
        success: true,
        data: booking
      });
    } catch (error) {
      next(error);
    }
  }

  static async createBooking(req, res, next) {
    try {
      const booking = await BookingService.createBooking(req.body, req.user.id);
      
      res.status(201).json({
        success: true,
        message: 'Agendamento criado com sucesso',
        data: booking
      });
    } catch (error) {
      next(error);
    }
  }

  static async updateBooking(req, res, next) {
    try {
      const { id } = req.params;
      const booking = await BookingService.updateBooking(id, req.body, req.user.id, req.user.role);
      
      res.json({
        success: true,
        message: 'Agendamento atualizado com sucesso',
        data: booking
      });
    } catch (error) {
      next(error);
    }
  }

  static async deleteBooking(req, res, next) {
    try {
      const { id } = req.params;
      const result = await BookingService.deleteBooking(id, req.user.id, req.user.role);
      
      res.json({
        success: true,
        message: result.message
      });
    } catch (error) {
      next(error);
    }
  }
}

