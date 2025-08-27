import { z } from 'zod';

// User validation schemas
export const createUserSchema = z.object({
  email: z.string().email('Email inválido'),
  name: z.string().min(2, 'Nome deve ter pelo menos 2 caracteres'),
  password: z.string().min(6, 'Senha deve ter pelo menos 6 caracteres').optional(),
  role: z.enum(['user', 'admin', 'maintenance']).default('user'),
  department: z.string().optional(),
  phone: z.string().optional(),
});

export const updateUserSchema = z.object({
  email: z.string().email('Email inválido').optional(),
  name: z.string().min(2, 'Nome deve ter pelo menos 2 caracteres').optional(),
  password: z.string().min(6, 'Senha deve ter pelo menos 6 caracteres').optional(),
  role: z.enum(['user', 'admin', 'maintenance']).optional(),
  department: z.string().optional(),
  phone: z.string().optional(),
  isActive: z.boolean().optional(),
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Senha atual é obrigatória'),
  newPassword: z.string().min(6, 'Nova senha deve ter pelo menos 6 caracteres'),
  confirmPassword: z.string().min(1, 'Confirmação de senha é obrigatória'),
}).refine((data) => data.newPassword === data.confirmPassword, {
  message: 'Senhas não coincidem',
  path: ['confirmPassword'],
});

// Booking validation schemas
export const createBookingSchema = z.object({
  title: z.string().min(3, 'Título deve ter pelo menos 3 caracteres'),
  description: z.string().optional(),
  startTime: z.string().datetime('Data/hora de início inválida'),
  endTime: z.string().datetime('Data/hora de fim inválida'),
  roomId: z.string().min(1, 'Sala é obrigatória'),
  attendees: z.number().int().min(1, 'Número de participantes deve ser maior que zero').optional(),
  notes: z.string().optional(),
}).refine((data) => {
  const start = new Date(data.startTime);
  const end = new Date(data.endTime);
  return start < end;
}, {
  message: 'Data/hora de início deve ser anterior à data/hora de fim',
  path: ['endTime'],
}).refine((data) => {
  const start = new Date(data.startTime);
  const now = new Date();
  return start > now;
}, {
  message: 'Não é possível agendar no passado',
  path: ['startTime'],
});

export const updateBookingSchema = z.object({
  title: z.string().min(3, 'Título deve ter pelo menos 3 caracteres').optional(),
  description: z.string().optional(),
  startTime: z.string().datetime('Data/hora de início inválida').optional(),
  endTime: z.string().datetime('Data/hora de fim inválida').optional(),
  roomId: z.string().min(1, 'Sala é obrigatória').optional(),
  status: z.enum(['pending', 'confirmed', 'cancelled', 'completed']).optional(),
  attendees: z.number().int().min(1, 'Número de participantes deve ser maior que zero').optional(),
  notes: z.string().optional(),
}).refine((data) => {
  if (data.startTime && data.endTime) {
    const start = new Date(data.startTime);
    const end = new Date(data.endTime);
    return start < end;
  }
  return true;
}, {
  message: 'Data/hora de início deve ser anterior à data/hora de fim',
  path: ['endTime'],
});

// Room validation schemas
export const createRoomSchema = z.object({
  name: z.string().min(2, 'Nome deve ter pelo menos 2 caracteres'),
  description: z.string().optional(),
  capacity: z.number().int().min(1, 'Capacidade deve ser maior que zero'),
  locationId: z.string().min(1, 'Localização é obrigatória'),
  roomTypeId: z.string().min(1, 'Tipo de sala é obrigatório'),
  equipment: z.array(z.string()).optional(),
});

export const updateRoomSchema = z.object({
  name: z.string().min(2, 'Nome deve ter pelo menos 2 caracteres').optional(),
  description: z.string().optional(),
  capacity: z.number().int().min(1, 'Capacidade deve ser maior que zero').optional(),
  locationId: z.string().min(1, 'Localização é obrigatória').optional(),
  roomTypeId: z.string().min(1, 'Tipo de sala é obrigatório').optional(),
  equipment: z.array(z.string()).optional(),
  isActive: z.boolean().optional(),
});

// Location validation schemas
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

// Room type validation schemas
export const createRoomTypeSchema = z.object({
  name: z.string().min(2, 'Nome deve ter pelo menos 2 caracteres'),
  description: z.string().optional(),
  color: z.string().regex(/^#[0-9A-F]{6}$/i, 'Cor deve estar no formato hexadecimal (#RRGGBB)'),
});

export const updateRoomTypeSchema = z.object({
  name: z.string().min(2, 'Nome deve ter pelo menos 2 caracteres').optional(),
  description: z.string().optional(),
  color: z.string().regex(/^#[0-9A-F]{6}$/i, 'Cor deve estar no formato hexadecimal (#RRGGBB)').optional(),
  isActive: z.boolean().optional(),
});

// Holiday validation schemas
export const createHolidaySchema = z.object({
  name: z.string().min(2, 'Nome deve ter pelo menos 2 caracteres'),
  date: z.string().datetime('Data inválida'),
  isRecurring: z.boolean().default(false),
});

export const updateHolidaySchema = z.object({
  name: z.string().min(2, 'Nome deve ter pelo menos 2 caracteres').optional(),
  date: z.string().datetime('Data inválida').optional(),
  isRecurring: z.boolean().optional(),
});

// Blackout validation schemas
export const createBlackoutSchema = z.object({
  title: z.string().min(3, 'Título deve ter pelo menos 3 caracteres'),
  description: z.string().optional(),
  startTime: z.string().datetime('Data/hora de início inválida'),
  endTime: z.string().datetime('Data/hora de fim inválida'),
  roomId: z.string().optional(), // null for all rooms
  reason: z.string().optional(),
}).refine((data) => {
  const start = new Date(data.startTime);
  const end = new Date(data.endTime);
  return start < end;
}, {
  message: 'Data/hora de início deve ser anterior à data/hora de fim',
  path: ['endTime'],
});

export const updateBlackoutSchema = z.object({
  title: z.string().min(3, 'Título deve ter pelo menos 3 caracteres').optional(),
  description: z.string().optional(),
  startTime: z.string().datetime('Data/hora de início inválida').optional(),
  endTime: z.string().datetime('Data/hora de fim inválida').optional(),
  roomId: z.string().optional(),
  reason: z.string().optional(),
}).refine((data) => {
  if (data.startTime && data.endTime) {
    const start = new Date(data.startTime);
    const end = new Date(data.endTime);
    return start < end;
  }
  return true;
}, {
  message: 'Data/hora de início deve ser anterior à data/hora de fim',
  path: ['endTime'],
});

// Issue validation schemas
export const createIssueSchema = z.object({
  title: z.string().min(3, 'Título deve ter pelo menos 3 caracteres'),
  description: z.string().min(10, 'Descrição deve ter pelo menos 10 caracteres'),
  priority: z.enum(['low', 'medium', 'high', 'critical']).default('medium'),
  roomId: z.string().optional(),
});

export const updateIssueSchema = z.object({
  title: z.string().min(3, 'Título deve ter pelo menos 3 caracteres').optional(),
  description: z.string().min(10, 'Descrição deve ter pelo menos 10 caracteres').optional(),
  priority: z.enum(['low', 'medium', 'high', 'critical']).optional(),
  status: z.enum(['open', 'in_progress', 'resolved', 'closed']).optional(),
  roomId: z.string().optional(),
  assignedTo: z.string().optional(),
});

// Pagination and query schemas
export const paginationSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
  search: z.string().optional(),
  sortBy: z.string().optional(),
  sortOrder: z.enum(['asc', 'desc']).default('asc'),
});

export const dateRangeSchema = z.object({
  startDate: z.string().datetime('Data de início inválida').optional(),
  endDate: z.string().datetime('Data de fim inválida').optional(),
}).refine((data) => {
  if (data.startDate && data.endDate) {
    const start = new Date(data.startDate);
    const end = new Date(data.endDate);
    return start <= end;
  }
  return true;
}, {
  message: 'Data de início deve ser anterior ou igual à data de fim',
  path: ['endDate'],
});

// Auth schemas
export const signInSchema = z.object({
  email: z.string().email('Email inválido'),
  password: z.string().min(1, 'Senha é obrigatória'),
});

// Availability check schema
export const availabilitySchema = z.object({
  roomId: z.string().min(1, 'ID da sala é obrigatório'),
  startTime: z.string().datetime('Data/hora de início inválida'),
  endTime: z.string().datetime('Data/hora de fim inválida'),
  excludeBookingId: z.string().optional(),
}).refine((data) => {
  const start = new Date(data.startTime);
  const end = new Date(data.endTime);
  return start < end;
}, {
  message: 'Data/hora de início deve ser anterior à data/hora de fim',
  path: ['endTime'],
});

