import { db } from '../db/index.js';
import { users } from '../db/schema.js';
import { eq, and, or, like, desc, asc } from 'drizzle-orm';
import { User } from '../domain/entities/User.js';

/**
 * User repository
 */
export class UserRepository {
  /**
   * Find user by ID
   * @param {string} id
   * @returns {Promise<User|null>}
   */
  async findById(id) {
    const result = await db.select().from(users).where(eq(users.id, id)).limit(1);
    return result[0] ? new User(result[0]) : null;
  }

  /**
   * Find user by email
   * @param {string} email
   * @returns {Promise<User|null>}
   */
  async findByEmail(email) {
    const result = await db.select().from(users).where(eq(users.email, email)).limit(1);
    return result[0] ? new User(result[0]) : null;
  }

  /**
   * Find all users with pagination and filters
   * @param {Object} params
   * @param {number} [params.page=1]
   * @param {number} [params.limit=10]
   * @param {string} [params.search]
   * @param {string} [params.role]
   * @param {boolean} [params.isActive]
   * @param {string} [params.sortBy='name']
   * @param {'asc'|'desc'} [params.sortOrder='asc']
   * @returns {Promise<{data: User[], total: number, page: number, limit: number, totalPages: number, hasNext: boolean, hasPrev: boolean}>}
   */
  async findAll(params = {}) {
    const {
      page = 1,
      limit = 10,
      search,
      role,
      isActive,
      sortBy = 'name',
      sortOrder = 'asc'
    } = params;

    const offset = (page - 1) * limit;
    
    // Build where conditions
    const conditions = [];
    
    if (search) {
      conditions.push(
        or(
          like(users.name, `%${search}%`),
          like(users.email, `%${search}%`),
          like(users.department, `%${search}%`)
        )
      );
    }
    
    if (role) {
      conditions.push(eq(users.role, role));
    }
    
    if (typeof isActive === 'boolean') {
      conditions.push(eq(users.isActive, isActive));
    }

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

    // Build order by
    const orderByClause = sortOrder === 'desc' 
      ? desc(users[sortBy] || users.name)
      : asc(users[sortBy] || users.name);

    // Get total count
    const totalResult = await db.select({ count: users.id }).from(users).where(whereClause);
    const total = totalResult.length;

    // Get paginated results
    const results = await db
      .select()
      .from(users)
      .where(whereClause)
      .orderBy(orderByClause)
      .limit(limit)
      .offset(offset);

    const data = results.map(user => new User(user));
    const totalPages = Math.ceil(total / limit);

    return {
      data,
      total,
      page,
      limit,
      totalPages,
      hasNext: page < totalPages,
      hasPrev: page > 1,
    };
  }

  /**
   * Create a new user
   * @param {Object} userData
   * @returns {Promise<User>}
   */
  async create(userData) {
    const result = await db.insert(users).values({
      ...userData,
      createdAt: new Date(),
      updatedAt: new Date(),
    }).returning();
    
    return new User(result[0]);
  }

  /**
   * Update user
   * @param {string} id
   * @param {Object} userData
   * @returns {Promise<User|null>}
   */
  async update(id, userData) {
    const result = await db
      .update(users)
      .set({
        ...userData,
        updatedAt: new Date(),
      })
      .where(eq(users.id, id))
      .returning();

    return result[0] ? new User(result[0]) : null;
  }

  /**
   * Delete user (soft delete by setting isActive to false)
   * @param {string} id
   * @returns {Promise<boolean>}
   */
  async delete(id) {
    const result = await db
      .update(users)
      .set({
        isActive: false,
        updatedAt: new Date(),
      })
      .where(eq(users.id, id))
      .returning();

    return result.length > 0;
  }

  /**
   * Hard delete user
   * @param {string} id
   * @returns {Promise<boolean>}
   */
  async hardDelete(id) {
    const result = await db.delete(users).where(eq(users.id, id)).returning();
    return result.length > 0;
  }

  /**
   * Check if email exists
   * @param {string} email
   * @param {string} [excludeId] - ID to exclude from check (for updates)
   * @returns {Promise<boolean>}
   */
  async emailExists(email, excludeId = null) {
    const conditions = [eq(users.email, email)];
    
    if (excludeId) {
      conditions.push(ne(users.id, excludeId));
    }

    const result = await db
      .select({ id: users.id })
      .from(users)
      .where(and(...conditions))
      .limit(1);

    return result.length > 0;
  }

  /**
   * Get users by role
   * @param {string} role
   * @returns {Promise<User[]>}
   */
  async findByRole(role) {
    const results = await db
      .select()
      .from(users)
      .where(and(eq(users.role, role), eq(users.isActive, true)))
      .orderBy(asc(users.name));

    return results.map(user => new User(user));
  }

  /**
   * Get active users count
   * @returns {Promise<number>}
   */
  async getActiveUsersCount() {
    const result = await db
      .select({ count: users.id })
      .from(users)
      .where(eq(users.isActive, true));

    return result.length;
  }
}

