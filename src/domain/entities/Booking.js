/**
 * Booking domain entity
 */
export class Booking {
  /**
   * @param {Object} data
   * @param {string} data.id
   * @param {string} data.title
   * @param {string} [data.description]
   * @param {Date} data.startTime
   * @param {Date} data.endTime
   * @param {string} data.userId
   * @param {string} data.roomId
   * @param {'pending' | 'confirmed' | 'cancelled' | 'completed'} data.status
   * @param {number} [data.attendees]
   * @param {string} [data.notes]
   * @param {Date} data.createdAt
   * @param {Date} data.updatedAt
   */
  constructor(data) {
    this.id = data.id;
    this.title = data.title;
    this.description = data.description;
    this.startTime = data.startTime;
    this.endTime = data.endTime;
    this.userId = data.userId;
    this.roomId = data.roomId;
    this.status = data.status;
    this.attendees = data.attendees;
    this.notes = data.notes;
    this.createdAt = data.createdAt;
    this.updatedAt = data.updatedAt;
  }

  /**
   * Check if booking is active
   * @returns {boolean}
   */
  isActive() {
    return this.status === 'confirmed' || this.status === 'pending';
  }

  /**
   * Check if booking is in the past
   * @returns {boolean}
   */
  isPast() {
    return this.endTime < new Date();
  }

  /**
   * Check if booking is in the future
   * @returns {boolean}
   */
  isFuture() {
    return this.startTime > new Date();
  }

  /**
   * Check if booking is currently happening
   * @returns {boolean}
   */
  isCurrent() {
    const now = new Date();
    return this.startTime <= now && this.endTime >= now;
  }

  /**
   * Get booking duration in minutes
   * @returns {number}
   */
  getDurationInMinutes() {
    return Math.floor((this.endTime - this.startTime) / (1000 * 60));
  }

  /**
   * Check if booking conflicts with another booking
   * @param {Booking} otherBooking
   * @returns {boolean}
   */
  conflictsWith(otherBooking) {
    if (this.roomId !== otherBooking.roomId) {
      return false;
    }

    if (this.id === otherBooking.id) {
      return false;
    }

    if (!this.isActive() || !otherBooking.isActive()) {
      return false;
    }

    return (
      (this.startTime < otherBooking.endTime) &&
      (this.endTime > otherBooking.startTime)
    );
  }

  /**
   * Check if user can edit this booking
   * @param {import('./User.js').User} user
   * @returns {boolean}
   */
  canBeEditedBy(user) {
    if (user.canManageBookings()) {
      return true;
    }

    if (this.userId === user.id && this.isFuture()) {
      return true;
    }

    return false;
  }

  /**
   * Check if user can cancel this booking
   * @param {import('./User.js').User} user
   * @returns {boolean}
   */
  canBeCancelledBy(user) {
    if (user.canManageBookings()) {
      return true;
    }

    if (this.userId === user.id && this.isFuture() && this.status !== 'cancelled') {
      return true;
    }

    return false;
  }

  /**
   * Validate booking data
   * @returns {Array<string>} Array of validation errors
   */
  validate() {
    const errors = [];

    if (!this.title || this.title.trim().length < 3) {
      errors.push('Título deve ter pelo menos 3 caracteres');
    }

    if (!this.startTime || !this.endTime) {
      errors.push('Horários de início e fim são obrigatórios');
    }

    if (this.startTime && this.endTime && this.startTime >= this.endTime) {
      errors.push('Horário de início deve ser anterior ao horário de fim');
    }

    if (this.startTime && this.startTime < new Date()) {
      errors.push('Não é possível agendar no passado');
    }

    if (this.attendees !== undefined && this.attendees < 1) {
      errors.push('Número de participantes deve ser maior que zero');
    }

    if (!['pending', 'confirmed', 'cancelled', 'completed'].includes(this.status)) {
      errors.push('Status do agendamento inválido');
    }

    return errors;
  }
}

