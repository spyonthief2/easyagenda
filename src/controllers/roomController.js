import { RoomService } from '../services/roomService.js';

export class RoomController {
  static async getAllRooms(req, res, next) {
    try {
      const { page, limit } = req.query;
      const rooms = await RoomService.getAllRooms(page, limit);
      
      res.json({
        success: true,
        data: rooms,
        pagination: {
          page,
          limit,
          total: rooms.length
        }
      });
    } catch (error) {
      next(error);
    }
  }

  static async getRoomById(req, res, next) {
    try {
      const { id } = req.params;
      const room = await RoomService.getRoomById(id);
      
      res.json({
        success: true,
        data: room
      });
    } catch (error) {
      next(error);
    }
  }

  static async createRoom(req, res, next) {
    try {
      const room = await RoomService.createRoom(req.body);
      
      res.status(201).json({
        success: true,
        message: 'Sala criada com sucesso',
        data: room
      });
    } catch (error) {
      next(error);
    }
  }

  static async updateRoom(req, res, next) {
    try {
      const { id } = req.params;
      const room = await RoomService.updateRoom(id, req.body);
      
      res.json({
        success: true,
        message: 'Sala atualizada com sucesso',
        data: room
      });
    } catch (error) {
      next(error);
    }
  }

  static async deleteRoom(req, res, next) {
    try {
      const { id } = req.params;
      const result = await RoomService.deleteRoom(id);
      
      res.json({
        success: true,
        message: result.message
      });
    } catch (error) {
      next(error);
    }
  }
}

