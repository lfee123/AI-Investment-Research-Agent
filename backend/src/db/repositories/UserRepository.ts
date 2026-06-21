import { prisma } from '../client';
import { UserSchema } from '../../utils/validation';
import { z } from 'zod';

export class UserRepository {
  /**
   * Creates a new user in the database.
   * Includes Zod validation to ensure data integrity.
   */
  static async createUser(data: z.infer<typeof UserSchema>) {
    const validData = UserSchema.parse(data);
    return prisma.user.create({
      data: validData,
    });
  }

  /**
   * Retrieves a user by their UUID.
   */
  static async getUserById(id: string) {
    return prisma.user.findUnique({
      where: { id },
    });
  }

  /**
   * Retrieves a user by their email address.
   */
  static async getUserByEmail(email: string) {
    return prisma.user.findUnique({
      where: { email },
    });
  }
}
