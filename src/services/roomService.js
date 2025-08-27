import { getDatabase } from '../config/database.js';
import { rooms, locations, roomTypes } from '../models/schema.js';
import { eq, and, desc, asc } from 'drizzle-orm';

export class RoomService {
  static async getAllRooms(page = 1, limit = 10) {
    const db = getDatabase();
    const offset = (page - 1) * limit;
    
    const roomsList = await db
      .select({
        id: rooms.id,
        name: rooms.name,
        description: rooms.description,
        capacity: rooms.capacity,
        equipment: rooms.equipment,
        isActive: rooms.isActive,
        createdAt: rooms.createdAt,
        location: {
          id: locations.id,
          name: locations.name,
          address: locations.address,
        },
        roomType: {
          id: roomTypes.id,
          name: roomTypes.name,
          color: roomTypes.color,
        }
      })
      .from(rooms)
      .leftJoin(locations, eq(rooms.locationId, locations.id))
      .leftJoin(roomTypes, eq(rooms.roomTypeId, roomTypes.id))
      .where(eq(rooms.isActive, true))
      .orderBy(asc(rooms.name))
      .limit(limit)
      .offset(offset);

    // Parse equipment JSON
    const parsedRooms = roomsList.map(room => ({
      ...room,
      equipment: room.equipment ? JSON.parse(room.equipment) : []
    }));

    return parsedRooms;
  }

  static async getRoomById(roomId) {
    const db = getDatabase();
    
    const room = await db
      .select({
        id: rooms.id,
        name: rooms.name,
        description: rooms.description,
        capacity: rooms.capacity,
        equipment: rooms.equipment,
        isActive: rooms.isActive,
        createdAt: rooms.createdAt,
        location: {
          id: locations.id,
          name: locations.name,
          address: locations.address,
        },
        roomType: {
          id: roomTypes.id,
          name: roomTypes.name,
          color: roomTypes.color,
        }
      })
      .from(rooms)
      .leftJoin(locations, eq(rooms.locationId, locations.id))
      .leftJoin(roomTypes, eq(rooms.roomTypeId, roomTypes.id))
      .where(eq(rooms.id, roomId))
      .limit(1);

    if (!room.length) {
      throw new Error('Sala não encontrada');
    }

    const foundRoom = room[0];
    return {
      ...foundRoom,
      equipment: foundRoom.equipment ? JSON.parse(foundRoom.equipment) : []
    };
  }

  static async createRoom(roomData) {
    const db = getDatabase();
    
    // Verify location exists
    const location = await db.select().from(locations).where(eq(locations.id, roomData.locationId)).limit(1);
    if (!location.length) {
      throw new Error('Local não encontrado');
    }

    // Verify room type exists
    const roomType = await db.select().from(roomTypes).where(eq(roomTypes.id, roomData.roomTypeId)).limit(1);
    if (!roomType.length) {
      throw new Error('Tipo de sala não encontrado');
    }

    const newRoom = await db.insert(rooms).values({
      ...roomData,
      equipment: roomData.equipment ? JSON.stringify(roomData.equipment) : null,
    }).returning();

    return this.getRoomById(newRoom[0].id);
  }

  static async updateRoom(roomId, roomData) {
    const db = getDatabase();
    
    // Check if room exists
    const existingRoom = await db.select().from(rooms).where(eq(rooms.id, roomId)).limit(1);
    if (!existingRoom.length) {
      throw new Error('Sala não encontrada');
    }

    // Verify location exists if provided
    if (roomData.locationId) {
      const location = await db.select().from(locations).where(eq(locations.id, roomData.locationId)).limit(1);
      if (!location.length) {
        throw new Error('Local não encontrado');
      }
    }

    // Verify room type exists if provided
    if (roomData.roomTypeId) {
      const roomType = await db.select().from(roomTypes).where(eq(roomTypes.id, roomData.roomTypeId)).limit(1);
      if (!roomType.length) {
        throw new Error('Tipo de sala não encontrado');
      }
    }

    const updateData = {
      ...roomData,
      updatedAt: new Date(),
    };

    if (roomData.equipment) {
      updateData.equipment = JSON.stringify(roomData.equipment);
    }

    await db.update(rooms).set(updateData).where(eq(rooms.id, roomId));

    return this.getRoomById(roomId);
  }

  static async deleteRoom(roomId) {
    const db = getDatabase();
    
    // Check if room exists
    const existingRoom = await db.select().from(rooms).where(eq(rooms.id, roomId)).limit(1);
    if (!existingRoom.length) {
      throw new Error('Sala não encontrada');
    }

    // Soft delete
    await db.update(rooms).set({ 
      isActive: false,
      updatedAt: new Date()
    }).where(eq(rooms.id, roomId));

    return { message: 'Sala removida com sucesso' };
  }
}

