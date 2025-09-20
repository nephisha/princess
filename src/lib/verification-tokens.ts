import { prisma } from "./database"
import crypto from "crypto"

export interface VerificationTokenData {
  userId: string
  email: string
  expires: Date
}

export class VerificationTokenService {
  // Generate a new verification token
  static async createToken(userId: string, email: string): Promise<string> {
    const token = crypto.randomBytes(32).toString('hex')
    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000) // 24 hours

    await prisma.emailVerificationToken.create({
      data: {
        userId,
        token,
        email,
        expiresAt,
      },
    })

    return token
  }

  // Get token data if valid and not expired
  static async getTokenData(token: string): Promise<VerificationTokenData | null> {
    const tokenRecord = await prisma.emailVerificationToken.findUnique({
      where: { token },
      include: { user: true },
    })

    if (!tokenRecord || tokenRecord.usedAt) {
      return null
    }

    if (new Date() > tokenRecord.expiresAt) {
      // Clean up expired token
      await this.deleteToken(token)
      return null
    }

    return {
      userId: tokenRecord.userId,
      email: tokenRecord.email,
      expires: tokenRecord.expiresAt,
    }
  }

  // Mark token as used
  static async markTokenAsUsed(token: string): Promise<void> {
    await prisma.emailVerificationToken.update({
      where: { token },
      data: { usedAt: new Date() },
    })
  }

  // Delete token
  static async deleteToken(token: string): Promise<void> {
    await prisma.emailVerificationToken.delete({
      where: { token },
    }).catch(() => {
      // Ignore if token doesn't exist
    })
  }

  // Clean up expired tokens (should be run periodically)
  static async cleanupExpiredTokens(): Promise<void> {
    await prisma.emailVerificationToken.deleteMany({
      where: {
        expiresAt: {
          lt: new Date(),
        },
      },
    })
  }

  // Delete all tokens for a user (useful when email is verified)
  static async deleteUserTokens(userId: string): Promise<void> {
    await prisma.emailVerificationToken.deleteMany({
      where: { userId },
    })
  }
}