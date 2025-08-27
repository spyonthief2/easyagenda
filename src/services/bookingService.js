import { getDatabase } from '../config/database.js';
import { bookings, rooms, users, locations, roomTypes } from '../models/schema.js';
import { eq, and, or, gte, lte, desc, asc, ne } from 'drizzle-orm';

export class BookingService {
  static async getAllBookings(page = 1, limit = 10, userId = null, startDate = null, endDate = null) {
    const db = getDatabase();
    const offset = (page - 1) * limit;
    
    let whereConditions = [];
    
    // Filter by user if provided
    if (userId) {
      whereConditions.push(eq(bookings.userId, userId));
    }
    
    // Filter by date range if provided
    if (startDate) {
      whereConditions.push(gte(bookings.startTime, new Date(startDate)));
    }
    
    if (endDate) {
      whereConditions.push(lte(bookings.endTime, new Date(endDate)));
    }

    const bookingsList = await db
      .select({
        id: bookings.id,
        title: bookings.title,
        description: bookings.description,
        startTime: bookings.startTime,
        endTime: bookings.endTime,
        status: bookings.status,
        attendees: bookings.attendees,
        notes: bookings.notes,
        createdAt: bookings.createdAt,
        user: {
          id: users.id,
          name: users.name,
          email: users.email,
          department: users.department,
        },
        room: {
          id: rooms.id,
          name: rooms.name,
          capacity: rooms.capacity,
          location: {
            id: locations.id,
            name: locations.name,
          },
          roomType: {
            id: roomTypes.id,
            name: roomTypes.name,
            color: roomTypes.color,
          }
        }
      })
      .from(bookings)
      .leftJoin(users, eq(bookings.userId, users.id))
      .leftJoin(rooms, eq(bookings.roomId, rooms.id))
      .leftJoin(locations, eq(rooms.locationId, locations.id))
      .leftJoin(roomTypes, eq(rooms.roomTypeId, roomTypes.id))
      .where(whereConditions.length > 0 ? and(...whereConditions) : undefined)
      .orderBy(desc(bookings.startTime))
      .limit(limit)
      .offset(offset);

    return bookingsList;
  }

  static async getBookingById(bookingId) {
    const db = getDatabase();
    
    const booking = await db
      .select({
        id: bookings.id,
        title: bookings.title,
        description: bookings.description,
        startTime: bookings.startTime,
        endTime: bookings.endTime,
        status: bookings.status,
        attendees: bookings.attendees,
        notes: bookings.notes,
        createdAt: bookings.createdAt,
        user: {
          id: users.id,
          name: users.name,
          email: users.email,
          department: users.department,
        },
        room: {
          id: rooms.id,
          name: rooms.name,
          capacity: rooms.capacity,
          location: {
            id: locations.id,
            name: locations.name,
          },
          roomType: {
            id: roomTypes.id,
            name: roomTypes.name,
            color: roomTypes.color,
          }
        }
      })
      .from(bookings)
      .leftJoin(users, eq(bookings.userId, users.id))
      .leftJoin(rooms, eq(bookings.roomId, rooms.id))
      .leftJoin(locations, eq(rooms.locationId, locations.id))
      .leftJoin(roomTypes, eq(rooms.roomTypeId, roomTypes.id))
      .where(eq(bookings.id, bookingId))
      .limit(1);

    if (!booking.length) {
      throw new Error('Agendamento não encontrado');
    }

    return booking[0];
  }

  static async checkRoomAvailability(roomId, startTime, endTime, excludeBookingId = null) {
    const db = getDatabase();
    
    let whereConditions = [
      eq(bookings.roomId, roomId),
      or(
        eq(bookings.status, 'confirmed'),
        eq(bookings.status, 'pending')
      ),
      or(
        and(
          lte(bookings.startTime, new Date(startTime)),
          gte(bookings.endTime, new Date(startTime))
        ),
        and(
          lte(bookings.startTime, new Date(endTime)),
          gte(bookings.endTime, new Date(endTime))
        ),
        and(
          gte(bookings.startTime, new Date(startTime)),
          lte(bookings.endTime, new Date(endTime))
        )
      )
    ];

    // Exclude current booking if updating
    if (excludeBookingId) {
      whereConditions.push(ne(bookings.id, excludeBookingId));
    }

    const conflictingBookings = await db
      .select()
      .from(bookings)
      .where(and(...whereConditions));

    return conflictingBookings.length === 0;
  }

  static async createBooking(bookingData, userId) {
    const db = getDatabase();
    
    // Verify room exists
    const room = await db.select().from(rooms).where(eq(rooms.id, bookingData.roomId)).limit(1);
    if (!room.length) {
      throw new Error('Sala não encontrada');
    }

    // Check room availability
    const isAvailable = await this.checkRoomAvailability(
      bookingData.roomId,
      bookingData.startTime,
      bookingData.endTime
    );

    if (!isAvailable) {
      throw new Error('Sala não disponível no horário solicitado');
    }

    // Validate attendees vs room capacity
    if (bookingData.attendees && bookingData.attendees > room[0].capacity) {
      throw new Error(`Número de participantes (${bookingData.attendees}) excede a capacidade da sala (${room[0].capacity})`);
    }

    const newBooking = await db.insert(bookings).values({
      ...bookingData,
      userId,
      startTime: new Date(bookingData.startTime),
      endTime: new Date(bookingData.endTime),
    }).returning();

    return this.getBookingById(newBooking[0].id);
  }

  static async updateBooking(bookingId, bookingData, userId, userRole) {
    const db = getDatabase();
    
    // Check if booking exists
    const existingBooking = await db.select().from(bookings).where(eq(bookings.id, bookingId)).limit(1);
    if (!existingBooking.length) {
      throw new Error('Agendamento não encontrado');
    }

    const booking = existingBooking[0];

    // Check permissions (user can only edit their own bookings, admin can edit any)
    if (userRole !== 'admin' && booking.userId !== userId) {
      throw new Error('Você não tem permissão para editar este agendamento');
    }

    // If updating time or room, check availability
    if (bookingData.startTime || bookingData.endTime || bookingData.roomId) {
      const roomId = bookingData.roomId || booking.roomId;
      const startTime = bookingData.startTime || booking.startTime;
      const endTime = bookingData.endTime || booking.endTime;

      const isAvailable = await this.checkRoomAvailability(
        roomId,
        startTime,
        endTime,
        bookingId
      );

      if (!isAvailable) {
        throw new Error('Sala não disponível no horário solicitado');
      }
    }

    const updateData = {
      ...bookingData,
      updatedAt: new Date(),
    };

    if (bookingData.startTime) {
      updateData.startTime = new Date(bookingData.startTime);
    }

    if (bookingData.endTime) {
      updateData.endTime = new Date(bookingData.endTime);
    }

    await db.update(bookings).set(updateData).where(eq(bookings.id, bookingId));

    return this.getBookingById(bookingId);
  }

  static async deleteBooking(bookingId, userId, userRole) {
    const db = getDatabase();
    
    // Check if booking exists
    const existingBooking = await db.select().from(bookings).where(eq(bookings.id, bookingId)).limit(1);
    if (!existingBooking.length) {
      throw new Error('Agendamento não encontrado');
    }

    const booking = existingBooking[0];

    // Check permissions (user can only delete their own bookings, admin can delete any)
    if (userRole !== 'admin' && booking.userId !== userId) {
      throw new Error('Você não tem permissão para excluir este agendamento');
    }

    // Update status to cancelled instead of deleting
    await db.update(bookings).set({ 
      status: 'cancelled',
      updatedAt: new Date()
    }).where(eq(bookings.id, bookingId));

    return { message: 'Agendamento cancelado com sucesso' };
  }
}

