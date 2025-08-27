import { Booking } from '@/domain/entities/Booking';
import { User } from '@/domain/entities/User';

describe('Booking Entity', () => {
  const now = new Date();
  const futureDate = new Date(now.getTime() + 2 * 60 * 60 * 1000); // 2 hours from now
  const pastDate = new Date(now.getTime() - 2 * 60 * 60 * 1000); // 2 hours ago

  const validBookingData = {
    id: 'booking-1',
    title: 'Test Meeting',
    description: 'Test description',
    startTime: futureDate,
    endTime: new Date(futureDate.getTime() + 60 * 60 * 1000), // 1 hour later
    userId: 'user-1',
    roomId: 'room-1',
    status: 'confirmed',
    attendees: 5,
    createdAt: now,
    updatedAt: now,
  };

  const adminUser = new User({
    id: 'admin-1',
    email: 'admin@example.com',
    name: 'Admin User',
    role: 'admin',
    isActive: true,
    createdAt: now,
    updatedAt: now,
  });

  const regularUser = new User({
    id: 'user-1',
    email: 'user@example.com',
    name: 'Regular User',
    role: 'user',
    isActive: true,
    createdAt: now,
    updatedAt: now,
  });

  describe('constructor', () => {
    it('should create a booking with valid data', () => {
      const booking = new Booking(validBookingData);
      
      expect(booking.id).toBe(validBookingData.id);
      expect(booking.title).toBe(validBookingData.title);
      expect(booking.startTime).toBe(validBookingData.startTime);
      expect(booking.endTime).toBe(validBookingData.endTime);
      expect(booking.status).toBe(validBookingData.status);
    });
  });

  describe('isActive', () => {
    it('should return true for confirmed bookings', () => {
      const booking = new Booking({ ...validBookingData, status: 'confirmed' });
      expect(booking.isActive()).toBe(true);
    });

    it('should return true for pending bookings', () => {
      const booking = new Booking({ ...validBookingData, status: 'pending' });
      expect(booking.isActive()).toBe(true);
    });

    it('should return false for cancelled bookings', () => {
      const booking = new Booking({ ...validBookingData, status: 'cancelled' });
      expect(booking.isActive()).toBe(false);
    });

    it('should return false for completed bookings', () => {
      const booking = new Booking({ ...validBookingData, status: 'completed' });
      expect(booking.isActive()).toBe(false);
    });
  });

  describe('isPast', () => {
    it('should return true for past bookings', () => {
      const pastBooking = new Booking({
        ...validBookingData,
        startTime: pastDate,
        endTime: new Date(pastDate.getTime() + 60 * 60 * 1000),
      });
      
      expect(pastBooking.isPast()).toBe(true);
    });

    it('should return false for future bookings', () => {
      const booking = new Booking(validBookingData);
      expect(booking.isPast()).toBe(false);
    });
  });

  describe('isFuture', () => {
    it('should return true for future bookings', () => {
      const booking = new Booking(validBookingData);
      expect(booking.isFuture()).toBe(true);
    });

    it('should return false for past bookings', () => {
      const pastBooking = new Booking({
        ...validBookingData,
        startTime: pastDate,
        endTime: new Date(pastDate.getTime() + 60 * 60 * 1000),
      });
      
      expect(pastBooking.isFuture()).toBe(false);
    });
  });

  describe('isCurrent', () => {
    it('should return true for current bookings', () => {
      const currentBooking = new Booking({
        ...validBookingData,
        startTime: new Date(now.getTime() - 30 * 60 * 1000), // 30 minutes ago
        endTime: new Date(now.getTime() + 30 * 60 * 1000), // 30 minutes from now
      });
      
      expect(currentBooking.isCurrent()).toBe(true);
    });

    it('should return false for future bookings', () => {
      const booking = new Booking(validBookingData);
      expect(booking.isCurrent()).toBe(false);
    });

    it('should return false for past bookings', () => {
      const pastBooking = new Booking({
        ...validBookingData,
        startTime: pastDate,
        endTime: new Date(pastDate.getTime() + 60 * 60 * 1000),
      });
      
      expect(pastBooking.isCurrent()).toBe(false);
    });
  });

  describe('getDurationInMinutes', () => {
    it('should return correct duration in minutes', () => {
      const booking = new Booking(validBookingData);
      expect(booking.getDurationInMinutes()).toBe(60); // 1 hour = 60 minutes
    });

    it('should handle 30-minute bookings', () => {
      const shortBooking = new Booking({
        ...validBookingData,
        endTime: new Date(validBookingData.startTime.getTime() + 30 * 60 * 1000),
      });
      
      expect(shortBooking.getDurationInMinutes()).toBe(30);
    });
  });

  describe('conflictsWith', () => {
    const booking1 = new Booking({
      ...validBookingData,
      id: 'booking-1',
      startTime: new Date('2023-12-25T10:00:00'),
      endTime: new Date('2023-12-25T11:00:00'),
    });

    it('should return true for overlapping bookings in same room', () => {
      const booking2 = new Booking({
        ...validBookingData,
        id: 'booking-2',
        startTime: new Date('2023-12-25T10:30:00'),
        endTime: new Date('2023-12-25T11:30:00'),
      });
      
      expect(booking1.conflictsWith(booking2)).toBe(true);
    });

    it('should return false for non-overlapping bookings', () => {
      const booking2 = new Booking({
        ...validBookingData,
        id: 'booking-2',
        startTime: new Date('2023-12-25T11:00:00'),
        endTime: new Date('2023-12-25T12:00:00'),
      });
      
      expect(booking1.conflictsWith(booking2)).toBe(false);
    });

    it('should return false for bookings in different rooms', () => {
      const booking2 = new Booking({
        ...validBookingData,
        id: 'booking-2',
        roomId: 'room-2',
        startTime: new Date('2023-12-25T10:30:00'),
        endTime: new Date('2023-12-25T11:30:00'),
      });
      
      expect(booking1.conflictsWith(booking2)).toBe(false);
    });

    it('should return false for same booking', () => {
      expect(booking1.conflictsWith(booking1)).toBe(false);
    });

    it('should return false if either booking is not active', () => {
      const cancelledBooking = new Booking({
        ...validBookingData,
        id: 'booking-2',
        status: 'cancelled',
        startTime: new Date('2023-12-25T10:30:00'),
        endTime: new Date('2023-12-25T11:30:00'),
      });
      
      expect(booking1.conflictsWith(cancelledBooking)).toBe(false);
    });
  });

  describe('canBeEditedBy', () => {
    it('should allow admin users to edit any booking', () => {
      const booking = new Booking(validBookingData);
      expect(booking.canBeEditedBy(adminUser)).toBe(true);
    });

    it('should allow users to edit their own future bookings', () => {
      const booking = new Booking({ ...validBookingData, userId: regularUser.id });
      expect(booking.canBeEditedBy(regularUser)).toBe(true);
    });

    it('should not allow users to edit other users bookings', () => {
      const booking = new Booking({ ...validBookingData, userId: 'other-user' });
      expect(booking.canBeEditedBy(regularUser)).toBe(false);
    });

    it('should not allow users to edit past bookings', () => {
      const pastBooking = new Booking({
        ...validBookingData,
        userId: regularUser.id,
        startTime: pastDate,
        endTime: new Date(pastDate.getTime() + 60 * 60 * 1000),
      });
      
      expect(pastBooking.canBeEditedBy(regularUser)).toBe(false);
    });
  });

  describe('canBeCancelledBy', () => {
    it('should allow admin users to cancel any booking', () => {
      const booking = new Booking(validBookingData);
      expect(booking.canBeCancelledBy(adminUser)).toBe(true);
    });

    it('should allow users to cancel their own future bookings', () => {
      const booking = new Booking({ ...validBookingData, userId: regularUser.id });
      expect(booking.canBeCancelledBy(regularUser)).toBe(true);
    });

    it('should not allow users to cancel other users bookings', () => {
      const booking = new Booking({ ...validBookingData, userId: 'other-user' });
      expect(booking.canBeCancelledBy(regularUser)).toBe(false);
    });

    it('should not allow cancelling already cancelled bookings', () => {
      const cancelledBooking = new Booking({
        ...validBookingData,
        userId: regularUser.id,
        status: 'cancelled',
      });
      
      expect(cancelledBooking.canBeCancelledBy(regularUser)).toBe(false);
    });
  });

  describe('validate', () => {
    it('should return no errors for valid booking', () => {
      const booking = new Booking(validBookingData);
      const errors = booking.validate();
      
      expect(errors).toHaveLength(0);
    });

    it('should return error for short title', () => {
      const invalidBooking = new Booking({
        ...validBookingData,
        title: 'AB',
      });
      
      const errors = invalidBooking.validate();
      
      expect(errors).toContain('Título deve ter pelo menos 3 caracteres');
    });

    it('should return error for end time before start time', () => {
      const invalidBooking = new Booking({
        ...validBookingData,
        startTime: futureDate,
        endTime: pastDate,
      });
      
      const errors = invalidBooking.validate();
      
      expect(errors).toContain('Horário de início deve ser anterior ao horário de fim');
    });

    it('should return error for booking in the past', () => {
      const invalidBooking = new Booking({
        ...validBookingData,
        startTime: pastDate,
        endTime: new Date(pastDate.getTime() + 60 * 60 * 1000),
      });
      
      const errors = invalidBooking.validate();
      
      expect(errors).toContain('Não é possível agendar no passado');
    });

    it('should return error for invalid attendees count', () => {
      const invalidBooking = new Booking({
        ...validBookingData,
        attendees: 0,
      });
      
      const errors = invalidBooking.validate();
      
      expect(errors).toContain('Número de participantes deve ser maior que zero');
    });

    it('should return error for invalid status', () => {
      const invalidBooking = new Booking({
        ...validBookingData,
        status: 'invalid-status',
      });
      
      const errors = invalidBooking.validate();
      
      expect(errors).toContain('Status do agendamento inválido');
    });
  });
});

