import { db } from '../db/index.js';
import { bookings, rooms, users, locations, roomTypes } from '../db/schema.js';
import { eq, and, or, gte, lte, like, desc, asc, between } from 'drizzle-orm';
import { Booking } from '../domain/entities/Booking.js';

/**
 * Booking repository
 */
export class BookingRepository {
  /**
   * Find booking by ID with relations
   * @param {string} id
   * @returns {Promise<Booking|null>}
   */
  async findById(id) {
    const result = await db
      .select({
        booking: bookings,
        user: users,
        room: rooms,
        location: locations,
        roomType: roomTypes,
      })
      .from(bookings)
      .leftJoin(users, eq(bookings.userId, users.id))
      .leftJoin(rooms, eq(bookings.roomId, rooms.id))
      .leftJoin(locations, eq(rooms.locationId, locations.id))
      .leftJoin(roomTypes, eq(rooms.roomTypeId, roomTypes.id))
      .where(eq(bookings.id, id))
      .limit(1);

    if (!result[0]) return null;

    const booking = new Booking(result[0].booking);
    booking.user = result[0].user;
    booking.room = {
      ...result[0].room,
      location: result[0].location,
      roomType: result[0].roomType,
    };

    return booking;
  }

  /**
   * Find all bookings with pagination and filters
   * @param {Object} params
   * @param {number} [params.page=1]
   * @param {number} [params.limit=10]
   * @param {string} [params.search]
   * @param {string} [params.userId]
   * @param {string} [params.roomId]
   * @param {string} [params.status]
   * @param {Date} [params.startDate]
   * @param {Date} [params.endDate]
   * @param {string} [params.sortBy='startTime']
   * @param {'asc'|'desc'} [params.sortOrder='asc']
   * @returns {Promise<{data: Booking[], total: number, page: number, limit: number, totalPages: number, hasNext: boolean, hasPrev: boolean}>}
   */
  async findAll(params = {}) {
    const {
      page = 1,
      limit = 10,
      search,
      userId,
      roomId,
      status,
      startDate,
      endDate,
      sortBy = 'startTime',
      sortOrder = 'asc'
    } = params;

    const offset = (page - 1) * limit;
    
    // Build where conditions
    const conditions = [];
    
    if (search) {
      conditions.push(
        or(
          like(bookings.title, `%${search}%`),
          like(bookings.description, `%${search}%`),
          like(users.name, `%${search}%`),
          like(rooms.name, `%${search}%`)
        )
      );
    }
    
    if (userId) {
      conditions.push(eq(bookings.userId, userId));
    }
    
    if (roomId) {
      conditions.push(eq(bookings.roomId, roomId));
    }
    
    if (status) {
      conditions.push(eq(bookings.status, status));
    }
    
    if (startDate) {
      conditions.push(gte(bookings.startTime, startDate));
    }
    
    if (endDate) {
      conditions.push(lte(bookings.endTime, endDate));
    }

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

    // Build order by
    const orderByClause = sortOrder === 'desc' 
      ? desc(bookings[sortBy] || bookings.startTime)
      : asc(bookings[sortBy] || bookings.startTime);

    // Get total count
    const totalResult = await db
      .select({ count: bookings.id })
      .from(bookings)
      .leftJoin(users, eq(bookings.userId, users.id))
      .leftJoin(rooms, eq(bookings.roomId, rooms.id))
      .where(whereClause);
    
    const total = totalResult.length;

    // Get paginated results with relations
    const results = await db
      .select({
        booking: bookings,
        user: users,
        room: rooms,
        location: locations,
        roomType: roomTypes,
      })
      .from(bookings)
      .leftJoin(users, eq(bookings.userId, users.id))
      .leftJoin(rooms, eq(bookings.roomId, rooms.id))
      .leftJoin(locations, eq(rooms.locationId, locations.id))
      .leftJoin(roomTypes, eq(rooms.roomTypeId, roomTypes.id))
      .where(whereClause)
      .orderBy(orderByClause)
      .limit(limit)
      .offset(offset);

    const data = results.map(result => {
      const booking = new Booking(result.booking);
      booking.user = result.user;
      booking.room = {
        ...result.room,
        location: result.location,
        roomType: result.roomType,
      };
      return booking;
    });

    const totalPages = Math.ceil(total / limit);

    return {
      data,
      total,
      page,
      limit,
      totalPages,
      hasNext: page < totalPages,
      hasPrev: page > 1,
    };
  }

  /**
   * Find bookings by date range
   * @param {Date} startDate
   * @param {Date} endDate
   * @param {string} [roomId]
   * @returns {Promise<Booking[]>}
   */
  async findByDateRange(startDate, endDate, roomId = null) {
    const conditions = [
      and(
        lte(bookings.startTime, endDate),
        gte(bookings.endTime, startDate),
        or(
          eq(bookings.status, 'confirmed'),
          eq(bookings.status, 'pending')
        )
      )
    ];

    if (roomId) {
      conditions.push(eq(bookings.roomId, roomId));
    }

    const results = await db
      .select({
        booking: bookings,
        user: users,
        room: rooms,
        location: locations,
        roomType: roomTypes,
      })
      .from(bookings)
      .leftJoin(users, eq(bookings.userId, users.id))
      .leftJoin(rooms, eq(bookings.roomId, rooms.id))
      .leftJoin(locations, eq(rooms.locationId, locations.id))
      .leftJoin(roomTypes, eq(rooms.roomTypeId, roomTypes.id))
      .where(and(...conditions))
      .orderBy(asc(bookings.startTime));

    return results.map(result => {
      const booking = new Booking(result.booking);
      booking.user = result.user;
      booking.room = {
        ...result.room,
        location: result.location,
        roomType: result.roomType,
      };
      return booking;
    });
  }

  /**
   * Check for booking conflicts
   * @param {string} roomId
   * @param {Date} startTime
   * @param {Date} endTime
   * @param {string} [excludeBookingId]
   * @returns {Promise<Booking[]>}
   */
  async findConflicts(roomId, startTime, endTime, excludeBookingId = null) {
    const conditions = [
      eq(bookings.roomId, roomId),
      and(
        lte(bookings.startTime, endTime),
        gte(bookings.endTime, startTime)
      ),
      or(
        eq(bookings.status, 'confirmed'),
        eq(bookings.status, 'pending')
      )
    ];

    if (excludeBookingId) {
      conditions.push(ne(bookings.id, excludeBookingId));
    }

    const results = await db
      .select()
      .from(bookings)
      .where(and(...conditions));

    return results.map(booking => new Booking(booking));
  }

  /**
   * Create a new booking
   * @param {Object} bookingData
   * @returns {Promise<Booking>}
   */
  async create(bookingData) {
    const result = await db.insert(bookings).values({
      ...bookingData,
      createdAt: new Date(),
      updatedAt: new Date(),
    }).returning();
    
    return new Booking(result[0]);
  }

  /**
   * Update booking
   * @param {string} id
   * @param {Object} bookingData
   * @returns {Promise<Booking|null>}
   */
  async update(id, bookingData) {
    const result = await db
      .update(bookings)
      .set({
        ...bookingData,
        updatedAt: new Date(),
      })
      .where(eq(bookings.id, id))
      .returning();

    return result[0] ? new Booking(result[0]) : null;
  }

  /**
   * Delete booking
   * @param {string} id
   * @returns {Promise<boolean>}
   */
  async delete(id) {
    const result = await db.delete(bookings).where(eq(bookings.id, id)).returning();
    return result.length > 0;
  }

  /**
   * Cancel booking
   * @param {string} id
   * @returns {Promise<Booking|null>}
   */
  async cancel(id) {
    const result = await db
      .update(bookings)
      .set({
        status: 'cancelled',
        updatedAt: new Date(),
      })
      .where(eq(bookings.id, id))
      .returning();

    return result[0] ? new Booking(result[0]) : null;
  }

  /**
   * Get bookings statistics
   * @param {Date} [startDate]
   * @param {Date} [endDate]
   * @returns {Promise<Object>}
   */
  async getStatistics(startDate = null, endDate = null) {
    const conditions = [];
    
    if (startDate) {
      conditions.push(gte(bookings.startTime, startDate));
    }
    
    if (endDate) {
      conditions.push(lte(bookings.endTime, endDate));
    }

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

    const results = await db
      .select({
        status: bookings.status,
        count: bookings.id,
      })
      .from(bookings)
      .where(whereClause);

    const stats = {
      total: results.length,
      confirmed: results.filter(r => r.status === 'confirmed').length,
      pending: results.filter(r => r.status === 'pending').length,
      cancelled: results.filter(r => r.status === 'cancelled').length,
      completed: results.filter(r => r.status === 'completed').length,
    };

    return stats;
  }

  /**
   * Get user's upcoming bookings
   * @param {string} userId
   * @param {number} [limit=5]
   * @returns {Promise<Booking[]>}
   */
  async findUpcomingByUser(userId, limit = 5) {
    const now = new Date();
    
    const results = await db
      .select({
        booking: bookings,
        room: rooms,
        location: locations,
        roomType: roomTypes,
      })
      .from(bookings)
      .leftJoin(rooms, eq(bookings.roomId, rooms.id))
      .leftJoin(locations, eq(rooms.locationId, locations.id))
      .leftJoin(roomTypes, eq(rooms.roomTypeId, roomTypes.id))
      .where(
        and(
          eq(bookings.userId, userId),
          gte(bookings.startTime, now),
          or(
            eq(bookings.status, 'confirmed'),
            eq(bookings.status, 'pending')
          )
        )
      )
      .orderBy(asc(bookings.startTime))
      .limit(limit);

    return results.map(result => {
      const booking = new Booking(result.booking);
      booking.room = {
        ...result.room,
        location: result.location,
        roomType: result.roomType,
      };
      return booking;
    });
  }
}

