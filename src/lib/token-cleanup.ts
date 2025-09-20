import { VerificationTokenService } from "./verification-tokens"
import { ResetTokenService } from "./reset-tokens"

/**
 * Cleanup service for expired tokens
 * This should be run periodically (e.g., via cron job or scheduled task)
 */
export class TokenCleanupService {
  /**
   * Clean up all expired tokens
   */
  static async cleanupExpiredTokens(): Promise<void> {
    try {
      console.log("Starting token cleanup...")
      
      // Clean up expired verification tokens
      await VerificationTokenService.cleanupExpiredTokens()
      console.log("Cleaned up expired verification tokens")
      
      // Clean up expired reset tokens
      await ResetTokenService.cleanupExpiredTokens()
      console.log("Cleaned up expired reset tokens")
      
      console.log("Token cleanup completed successfully")
    } catch (error) {
      console.error("Error during token cleanup:", error)
      throw error
    }
  }
  
  /**
   * Get token statistics for monitoring
   */
  static async getTokenStats(): Promise<{
    verificationTokens: { total: number; expired: number }
    resetTokens: { total: number; expired: number }
  }> {
    const { prisma } = await import("./database")
    
    const now = new Date()
    
    // Get verification token stats
    const totalVerificationTokens = await prisma.emailVerificationToken.count()
    const expiredVerificationTokens = await prisma.emailVerificationToken.count({
      where: { expiresAt: { lt: now } }
    })
    
    // Get reset token stats
    const totalResetTokens = await prisma.passwordResetToken.count()
    const expiredResetTokens = await prisma.passwordResetToken.count({
      where: { expiresAt: { lt: now } }
    })
    
    return {
      verificationTokens: {
        total: totalVerificationTokens,
        expired: expiredVerificationTokens
      },
      resetTokens: {
        total: totalResetTokens,
        expired: expiredResetTokens
      }
    }
  }
}

/**
 * Initialize periodic token cleanup
 * Call this in your application startup
 */
export function initializeTokenCleanup(): void {
  // Run cleanup every hour
  const CLEANUP_INTERVAL = 60 * 60 * 1000 // 1 hour in milliseconds
  
  setInterval(async () => {
    try {
      await TokenCleanupService.cleanupExpiredTokens()
    } catch (error) {
      console.error("Scheduled token cleanup failed:", error)
    }
  }, CLEANUP_INTERVAL)
  
  console.log("Token cleanup service initialized")
}