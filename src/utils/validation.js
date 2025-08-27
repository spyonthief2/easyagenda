import { z } from 'zod';

// User schemas
export const createUserSchema = z.object({
  email: z.string().email('Email inválido'),
  name: z.string().min(2, 'Nome deve ter pelo menos 2 caracteres'),
  password: z.string().min(6, 'Senha deve ter pelo menos 6 caracteres'),
  role: z.enum(['user', 'admin', 'maintenance']).default('user'),
  department: z.string().optional(),
  phone: z.string().optional(),
});

export const loginSchema = z.object({
  email: z.string().email('Email inválido'),
  password: z.string().min(1, 'Senha é obrigatória'),
});

export const updateUserSchema = z.object({
  name: z.string().min(2, 'Nome deve ter pelo menos 2 caracteres').optional(),
  department: z.string().optional(),
  phone: z.string().optional(),
  isActive: z.boolean().optional(),
});

// Location schemas
export const createLocationSchema = z.object({
  name: z.string().min(2, 'Nome deve ter pelo menos 2 caracteres'),
  address: z.string().optional(),
  description: z.string().optional(),
});

export const updateLocationSchema = z.object({
  name: z.string().min(2, 'Nome deve ter pelo menos 2 caracteres').optional(),
  address: z.string().optional(),
  description: z.string().optional(),
  isActive: z.boolean().optional(),
});

// Room type schemas
export const createRoomTypeSchema = z.object({
  name: z.string().min(2, 'Nome deve ter pelo menos 2 caracteres'),
  description: z.string().optional(),
  color: z.string().regex(/^#[0-9A-F]{6}$/i, 'Cor deve estar no formato hexadecimal').default('#3B82F6'),
});

export const updateRoomTypeSchema = z.object({
  name: z.string().min(2, 'Nome deve ter pelo menos 2 caracteres').optional(),
  description: z.string().optional(),
  color: z.string().regex(/^#[0-9A-F]{6}$/i, 'Cor deve estar no formato hexadecimal').optional(),
  isActive: z.boolean().optional(),
});

// Room schemas
export const createRoomSchema = z.object({
  name: z.string().min(2, 'Nome deve ter pelo menos 2 caracteres'),
  description: z.string().optional(),
  capacity: z.number().int().min(1, 'Capacidade deve ser pelo menos 1'),
  locationId: z.string().min(1, 'Local é obrigatório'),
  roomTypeId: z.string().min(1, 'Tipo de sala é obrigatório'),
  equipment: z.array(z.string()).optional(),
});

export const updateRoomSchema = z.object({
  name: z.string().min(2, 'Nome deve ter pelo menos 2 caracteres').optional(),
  description: z.string().optional(),
  capacity: z.number().int().min(1, 'Capacidade deve ser pelo menos 1').optional(),
  locationId: z.string().min(1, 'Local é obrigatório').optional(),
  roomTypeId: z.string().min(1, 'Tipo de sala é obrigatório').optional(),
  equipment: z.array(z.string()).optional(),
  isActive: z.boolean().optional(),
});

// Booking schemas
export const createBookingSchema = z.object({
  title: z.string().min(2, 'Título deve ter pelo menos 2 caracteres'),
  description: z.string().optional(),
  startTime: z.string().datetime('Data/hora de início inválida'),
  endTime: z.string().datetime('Data/hora de fim inválida'),
  roomId: z.string().min(1, 'Sala é obrigatória'),
  attendees: z.number().int().min(1, 'Número de participantes deve ser pelo menos 1').optional(),
  notes: z.string().optional(),
}).refine((data) => {
  const start = new Date(data.startTime);
  const end = new Date(data.endTime);
  return end > start;
}, {
  message: 'Data/hora de fim deve ser posterior à de início',
  path: ['endTime'],
});

export const updateBookingSchema = z.object({
  title: z.string().min(2, 'Título deve ter pelo menos 2 caracteres').optional(),
  description: z.string().optional(),
  startTime: z.string().datetime('Data/hora de início inválida').optional(),
  endTime: z.string().datetime('Data/hora de fim inválida').optional(),
  status: z.enum(['pending', 'confirmed', 'cancelled', 'completed']).optional(),
  attendees: z.number().int().min(1, 'Número de participantes deve ser pelo menos 1').optional(),
  notes: z.string().optional(),
});

// Issue schemas
export const createIssueSchema = z.object({
  title: z.string().min(2, 'Título deve ter pelo menos 2 caracteres'),
  description: z.string().min(10, 'Descrição deve ter pelo menos 10 caracteres'),
  priority: z.enum(['low', 'medium', 'high', 'critical']).default('medium'),
  roomId: z.string().optional(),
});

export const updateIssueSchema = z.object({
  title: z.string().min(2, 'Título deve ter pelo menos 2 caracteres').optional(),
  description: z.string().min(10, 'Descrição deve ter pelo menos 10 caracteres').optional(),
  priority: z.enum(['low', 'medium', 'high', 'critical']).optional(),
  status: z.enum(['open', 'in_progress', 'resolved', 'closed']).optional(),
  assignedTo: z.string().optional(),
});

// Blackout schemas
export const createBlackoutSchema = z.object({
  title: z.string().min(2, 'Título deve ter pelo menos 2 caracteres'),
  description: z.string().optional(),
  startTime: z.string().datetime('Data/hora de início inválida'),
  endTime: z.string().datetime('Data/hora de fim inválida'),
  roomId: z.string().optional(), // null for all rooms
  reason: z.string().optional(),
}).refine((data) => {
  const start = new Date(data.startTime);
  const end = new Date(data.endTime);
  return end > start;
}, {
  message: 'Data/hora de fim deve ser posterior à de início',
  path: ['endTime'],
});

// Holiday schemas
export const createHolidaySchema = z.object({
  name: z.string().min(2, 'Nome deve ter pelo menos 2 caracteres'),
  date: z.string().datetime('Data inválida'),
  isRecurring: z.boolean().default(false),
});

// Query schemas
export const paginationSchema = z.object({
  page: z.string().optional().transform(val => parseInt(val) || 1),
  limit: z.string().optional().transform(val => Math.min(parseInt(val) || 10, 100)),
});

export const dateRangeSchema = z.object({
  startDate: z.string().optional(),
  endDate: z.string().optional(),
});

