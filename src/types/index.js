/**
 * @typedef {Object} User
 * @property {string} id
 * @property {string} email
 * @property {string} name
 * @property {string} [password]
 * @property {'user' | 'admin' | 'maintenance'} role
 * @property {string} [department]
 * @property {string} [phone]
 * @property {boolean} isActive
 * @property {Date} createdAt
 * @property {Date} updatedAt
 */

/**
 * @typedef {Object} Location
 * @property {string} id
 * @property {string} name
 * @property {string} [address]
 * @property {string} [description]
 * @property {boolean} isActive
 * @property {Date} createdAt
 * @property {Date} updatedAt
 */

/**
 * @typedef {Object} RoomType
 * @property {string} id
 * @property {string} name
 * @property {string} [description]
 * @property {string} color
 * @property {boolean} isActive
 * @property {Date} createdAt
 * @property {Date} updatedAt
 */

/**
 * @typedef {Object} Room
 * @property {string} id
 * @property {string} name
 * @property {string} [description]
 * @property {number} capacity
 * @property {string} locationId
 * @property {string} roomTypeId
 * @property {string} [equipment] - JSON string
 * @property {boolean} isActive
 * @property {Date} createdAt
 * @property {Date} updatedAt
 * @property {Location} [location]
 * @property {RoomType} [roomType]
 */

/**
 * @typedef {Object} Booking
 * @property {string} id
 * @property {string} title
 * @property {string} [description]
 * @property {Date} startTime
 * @property {Date} endTime
 * @property {string} userId
 * @property {string} roomId
 * @property {'pending' | 'confirmed' | 'cancelled' | 'completed'} status
 * @property {number} [attendees]
 * @property {string} [notes]
 * @property {Date} createdAt
 * @property {Date} updatedAt
 * @property {User} [user]
 * @property {Room} [room]
 */

/**
 * @typedef {Object} Holiday
 * @property {string} id
 * @property {string} name
 * @property {Date} date
 * @property {boolean} isRecurring
 * @property {Date} createdAt
 * @property {Date} updatedAt
 */

/**
 * @typedef {Object} Blackout
 * @property {string} id
 * @property {string} title
 * @property {string} [description]
 * @property {Date} startTime
 * @property {Date} endTime
 * @property {string} [roomId]
 * @property {string} [reason]
 * @property {string} createdBy
 * @property {Date} createdAt
 * @property {Date} updatedAt
 * @property {Room} [room]
 * @property {User} [createdByUser]
 */

/**
 * @typedef {Object} Issue
 * @property {string} id
 * @property {string} title
 * @property {string} description
 * @property {'low' | 'medium' | 'high' | 'critical'} priority
 * @property {'open' | 'in_progress' | 'resolved' | 'closed'} status
 * @property {string} [roomId]
 * @property {string} reportedBy
 * @property {string} [assignedTo]
 * @property {Date} [resolvedAt]
 * @property {Date} createdAt
 * @property {Date} updatedAt
 * @property {Room} [room]
 * @property {User} [reportedByUser]
 * @property {User} [assignedToUser]
 */

/**
 * @typedef {Object} AuditLog
 * @property {string} id
 * @property {string} action
 * @property {string} entityType
 * @property {string} entityId
 * @property {string} [userId]
 * @property {string} [changes] - JSON string
 * @property {string} [ipAddress]
 * @property {string} [userAgent]
 * @property {Date} createdAt
 * @property {User} [user]
 */

/**
 * @typedef {Object} PaginationParams
 * @property {number} [page=1]
 * @property {number} [limit=10]
 * @property {string} [search]
 * @property {string} [sortBy]
 * @property {'asc' | 'desc'} [sortOrder='asc']
 */

/**
 * @typedef {Object} PaginatedResult
 * @property {Array} data
 * @property {number} total
 * @property {number} page
 * @property {number} limit
 * @property {number} totalPages
 * @property {boolean} hasNext
 * @property {boolean} hasPrev
 */

/**
 * @typedef {Object} ApiResponse
 * @property {boolean} success
 * @property {any} [data]
 * @property {string} [message]
 * @property {Array<string>} [errors]
 */

/**
 * @typedef {Object} AuthSession
 * @property {User} user
 * @property {string} [accessToken]
 * @property {Date} [expires]
 */

export {};

