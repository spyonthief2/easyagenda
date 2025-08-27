/**
 * User domain entity
 */
export class User {
  /**
   * @param {Object} data
   * @param {string} data.id
   * @param {string} data.email
   * @param {string} data.name
   * @param {string} [data.password]
   * @param {'user' | 'admin' | 'maintenance'} data.role
   * @param {string} [data.department]
   * @param {string} [data.phone]
   * @param {boolean} data.isActive
   * @param {Date} data.createdAt
   * @param {Date} data.updatedAt
   */
  constructor(data) {
    this.id = data.id;
    this.email = data.email;
    this.name = data.name;
    this.password = data.password;
    this.role = data.role;
    this.department = data.department;
    this.phone = data.phone;
    this.isActive = data.isActive;
    this.createdAt = data.createdAt;
    this.updatedAt = data.updatedAt;
  }

  /**
   * Check if user is admin
   * @returns {boolean}
   */
  isAdmin() {
    return this.role === 'admin';
  }

  /**
   * Check if user is maintenance
   * @returns {boolean}
   */
  isMaintenance() {
    return this.role === 'maintenance';
  }

  /**
   * Check if user can manage bookings
   * @returns {boolean}
   */
  canManageBookings() {
    return this.role === 'admin' || this.role === 'maintenance';
  }

  /**
   * Check if user can manage rooms
   * @returns {boolean}
   */
  canManageRooms() {
    return this.role === 'admin';
  }

  /**
   * Check if user can manage users
   * @returns {boolean}
   */
  canManageUsers() {
    return this.role === 'admin';
  }

  /**
   * Get user without sensitive data
   * @returns {Object}
   */
  toSafeObject() {
    const { password, ...safeUser } = this;
    return safeUser;
  }

  /**
   * Validate user data
   * @returns {Array<string>} Array of validation errors
   */
  validate() {
    const errors = [];

    if (!this.email || !this.email.includes('@')) {
      errors.push('Email inválido');
    }

    if (!this.name || this.name.trim().length < 2) {
      errors.push('Nome deve ter pelo menos 2 caracteres');
    }

    if (!['user', 'admin', 'maintenance'].includes(this.role)) {
      errors.push('Papel do usuário inválido');
    }

    return errors;
  }
}

