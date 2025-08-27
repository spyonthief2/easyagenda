import { getDatabase } from '../config/database.js';
import { users } from '../models/schema.js';
import { eq } from 'drizzle-orm';
import { hashPassword, comparePassword, generateToken } from '../utils/auth.js';

export class AuthService {
  static async register(userData) {
    const db = getDatabase();
    
    // Check if user already exists
    const existingUser = await db.select().from(users).where(eq(users.email, userData.email)).limit(1);
    
    if (existingUser.length > 0) {
      throw new Error('Usuário já existe com este email');
    }

    // Hash password
    const hashedPassword = await hashPassword(userData.password);

    // Create user
    const newUser = await db.insert(users).values({
      ...userData,
      password: hashedPassword,
    }).returning();

    // Remove password from response
    const { password, ...userWithoutPassword } = newUser[0];
    
    return userWithoutPassword;
  }

  static async login(email, password) {
    const db = getDatabase();
    
    // Find user
    const user = await db.select().from(users).where(eq(users.email, email)).limit(1);
    
    if (!user.length) {
      throw new Error('Credenciais inválidas');
    }

    const foundUser = user[0];

    // Check if user is active
    if (!foundUser.isActive) {
      throw new Error('Usuário inativo');
    }

    // Verify password
    const isValidPassword = await comparePassword(password, foundUser.password);
    
    if (!isValidPassword) {
      throw new Error('Credenciais inválidas');
    }

    // Generate token
    const token = generateToken({ 
      userId: foundUser.id, 
      email: foundUser.email,
      role: foundUser.role 
    });

    // Remove password from response
    const { password: _, ...userWithoutPassword } = foundUser;

    return {
      user: userWithoutPassword,
      token
    };
  }

  static async getUserById(userId) {
    const db = getDatabase();
    
    const user = await db.select().from(users).where(eq(users.id, userId)).limit(1);
    
    if (!user.length) {
      throw new Error('Usuário não encontrado');
    }

    const { password, ...userWithoutPassword } = user[0];
    return userWithoutPassword;
  }
}

