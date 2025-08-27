import { Router } from 'express';
import { RoomController } from '../controllers/roomController.js';
import { validateBody, validateQuery, validateParams } from '../middleware/validation.js';
import { authenticateToken, requireAdmin } from '../middleware/auth.js';
import { createRoomSchema, updateRoomSchema, paginationSchema } from '../utils/validation.js';
import { z } from 'zod';

const router = Router();

const idSchema = z.object({
  id: z.string().min(1, 'ID é obrigatório')
});

// All routes require authentication
router.use(authenticateToken);

// Get all rooms (all users)
router.get('/', validateQuery(paginationSchema), RoomController.getAllRooms);

// Get room by ID (all users)
router.get('/:id', validateParams(idSchema), RoomController.getRoomById);

// Create room (admin only)
router.post('/', requireAdmin, validateBody(createRoomSchema), RoomController.createRoom);

// Update room (admin only)
router.put('/:id', requireAdmin, validateParams(idSchema), validateBody(updateRoomSchema), RoomController.updateRoom);

// Delete room (admin only)
router.delete('/:id', requireAdmin, validateParams(idSchema), RoomController.deleteRoom);

export default router;

