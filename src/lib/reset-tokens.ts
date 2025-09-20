import { prisma } from "./database"
import crypto from "crypto"

export interface ResetTokenData {
  userId: string
  expires: Date
}

export class ResetTokenService {
  // Generate a new reset token
  static async createToken(userId: string): Promise<string> {
    const token = crypto.randomBytes(32).toString('hex')
    const expiresAt = new Date(Date.now() + 60 * 60 * 1000) // 1 hour

    await prisma.passwordResetToken.create({
      data: {
        userId,
        token,
        expiresAt,
      },
    })

    return token
  }

  // Get token data if valid and not expired
  static async getTokenData(token: string): Promise<ResetTokenData | null> {
    const tokenRecord = await prisma.passwordResetToken.findUnique({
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
      expires: tokenRecord.expiresAt,
    }
  }

  // Mark token as used
  static async markTokenAsUsed(token: string): Promise<void> {
    await prisma.passwordResetToken.update({
      where: { token },
      data: { usedAt: new Date() },
    })
  }

  // Delete token
  static async deleteToken(token: string): Promise<void> {
    await prisma.passwordResetToken.delete({
      where: { token },
    }).catch(() => {
      // Ignore if token doesn't exist
    })
  }

  // Clean up expired tokens (should be run periodically)
  static async cleanupExpiredTokens(): Promise<void> {
    await prisma.passwordResetToken.deleteMany({
      where: {
        expiresAt: {
          lt: new Date(),
        },
      },
    })
  }

  // Delete all tokens for a user (useful for security)
  static async deleteUserTokens(userId: string): Promise<void> {
    await prisma.passwordResetToken.deleteMany({
      where: { userId },
    })
  }
}