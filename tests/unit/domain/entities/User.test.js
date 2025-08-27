import { User } from '@/domain/entities/User';

describe('User Entity', () => {
  const validUserData = {
    id: 'user-1',
    email: 'test@example.com',
    name: 'Test User',
    role: 'user',
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  describe('constructor', () => {
    it('should create a user with valid data', () => {
      const user = new User(validUserData);
      
      expect(user.id).toBe(validUserData.id);
      expect(user.email).toBe(validUserData.email);
      expect(user.name).toBe(validUserData.name);
      expect(user.role).toBe(validUserData.role);
      expect(user.isActive).toBe(validUserData.isActive);
    });
  });

  describe('isAdmin', () => {
    it('should return true for admin users', () => {
      const adminUser = new User({ ...validUserData, role: 'admin' });
      expect(adminUser.isAdmin()).toBe(true);
    });

    it('should return false for non-admin users', () => {
      const regularUser = new User({ ...validUserData, role: 'user' });
      expect(regularUser.isAdmin()).toBe(false);
    });
  });

  describe('isMaintenance', () => {
    it('should return true for maintenance users', () => {
      const maintenanceUser = new User({ ...validUserData, role: 'maintenance' });
      expect(maintenanceUser.isMaintenance()).toBe(true);
    });

    it('should return false for non-maintenance users', () => {
      const regularUser = new User({ ...validUserData, role: 'user' });
      expect(regularUser.isMaintenance()).toBe(false);
    });
  });

  describe('canManageBookings', () => {
    it('should return true for admin users', () => {
      const adminUser = new User({ ...validUserData, role: 'admin' });
      expect(adminUser.canManageBookings()).toBe(true);
    });

    it('should return true for maintenance users', () => {
      const maintenanceUser = new User({ ...validUserData, role: 'maintenance' });
      expect(maintenanceUser.canManageBookings()).toBe(true);
    });

    it('should return false for regular users', () => {
      const regularUser = new User({ ...validUserData, role: 'user' });
      expect(regularUser.canManageBookings()).toBe(false);
    });
  });

  describe('canManageRooms', () => {
    it('should return true for admin users', () => {
      const adminUser = new User({ ...validUserData, role: 'admin' });
      expect(adminUser.canManageRooms()).toBe(true);
    });

    it('should return false for non-admin users', () => {
      const regularUser = new User({ ...validUserData, role: 'user' });
      expect(regularUser.canManageRooms()).toBe(false);
      
      const maintenanceUser = new User({ ...validUserData, role: 'maintenance' });
      expect(maintenanceUser.canManageRooms()).toBe(false);
    });
  });

  describe('canManageUsers', () => {
    it('should return true for admin users', () => {
      const adminUser = new User({ ...validUserData, role: 'admin' });
      expect(adminUser.canManageUsers()).toBe(true);
    });

    it('should return false for non-admin users', () => {
      const regularUser = new User({ ...validUserData, role: 'user' });
      expect(regularUser.canManageUsers()).toBe(false);
      
      const maintenanceUser = new User({ ...validUserData, role: 'maintenance' });
      expect(maintenanceUser.canManageUsers()).toBe(false);
    });
  });

  describe('toSafeObject', () => {
    it('should return user object without password', () => {
      const userWithPassword = new User({
        ...validUserData,
        password: 'secret-password',
      });
      
      const safeObject = userWithPassword.toSafeObject();
      
      expect(safeObject.password).toBeUndefined();
      expect(safeObject.email).toBe(validUserData.email);
      expect(safeObject.name).toBe(validUserData.name);
    });
  });

  describe('validate', () => {
    it('should return no errors for valid user', () => {
      const user = new User(validUserData);
      const errors = user.validate();
      
      expect(errors).toHaveLength(0);
    });

    it('should return error for invalid email', () => {
      const invalidUser = new User({
        ...validUserData,
        email: 'invalid-email',
      });
      
      const errors = invalidUser.validate();
      
      expect(errors).toContain('Email inválido');
    });

    it('should return error for short name', () => {
      const invalidUser = new User({
        ...validUserData,
        name: 'A',
      });
      
      const errors = invalidUser.validate();
      
      expect(errors).toContain('Nome deve ter pelo menos 2 caracteres');
    });

    it('should return error for invalid role', () => {
      const invalidUser = new User({
        ...validUserData,
        role: 'invalid-role',
      });
      
      const errors = invalidUser.validate();
      
      expect(errors).toContain('Papel do usuário inválido');
    });

    it('should return multiple errors for multiple invalid fields', () => {
      const invalidUser = new User({
        ...validUserData,
        email: 'invalid-email',
        name: 'A',
        role: 'invalid-role',
      });
      
      const errors = invalidUser.validate();
      
      expect(errors).toHaveLength(3);
      expect(errors).toContain('Email inválido');
      expect(errors).toContain('Nome deve ter pelo menos 2 caracteres');
      expect(errors).toContain('Papel do usuário inválido');
    });
  });
});

