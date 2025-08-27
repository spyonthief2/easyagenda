import { Router } from 'express';
import authRoutes from './auth.js';
import roomRoutes from './rooms.js';
import bookingRoutes from './bookings.js';

const router = Router();

// Health check
router.get('/health', (req, res) => {
  res.json({
    success: true,
    message: 'EasyAgenda API está funcionando',
    timestamp: new Date().toISOString(),
    version: '1.0.0'
  });
});

// API routes
router.use('/auth', authRoutes);
router.use('/rooms', roomRoutes);
router.use('/bookings', bookingRoutes);

export default router;

