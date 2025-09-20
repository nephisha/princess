import { NextRequest, NextResponse } from "next/server"
import { hashPassword } from "@/lib/auth"
import { resetPasswordSchema, validateAndSanitize, formatValidationErrors } from "@/lib/validation"
import { withRateLimit } from "@/lib/rate-limit"
import { ResetTokenService } from "@/lib/reset-tokens"
import { prisma } from "@/lib/database"

async function updateUserPassword(userId: string, newPassword: string): Promise<boolean> {
  try {
    const hashedPassword = await hashPassword(newPassword)
    await prisma.user.update({
      where: { id: userId },
      data: { passwordHash: hashedPassword }
    })
    return true
  } catch (error) {
    console.error("Error updating user password:", error)
    return false
  }
}

async function resetPasswordHandler(request: NextRequest) {
  try {
    const body = await request.json()
    
    // Validate and sanitize input data
    const validation = validateAndSanitize(resetPasswordSchema, body)
    if (!validation.success) {
      return NextResponse.json(
        { 
          error: "Invalid input data", 
          details: formatValidationErrors(validation.errors) 
        },
        { status: 400 }
      )
    }
    
    const validatedData = validation.data
    
    // Check if token exists and is valid
    const tokenData = await ResetTokenService.getTokenData(validatedData.token)
    if (!tokenData) {
      return NextResponse.json(
        { error: "Invalid or expired reset token" },
        { status: 400 }
      )
    }
    
    // Update user password
    const success = await updateUserPassword(tokenData.userId, validatedData.password)
    if (!success) {
      return NextResponse.json(
        { error: "User not found" },
        { status: 404 }
      )
    }
    
    // Mark token as used and clean up user's reset tokens
    await ResetTokenService.markTokenAsUsed(validatedData.token)
    await ResetTokenService.deleteUserTokens(tokenData.userId)
    
    return NextResponse.json({
      message: "Password reset successfully"
    })
    
  } catch (error) {
    console.error("Reset password error:", error)
    
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}

// Apply strict rate limiting to reset password endpoint
export const POST = withRateLimit(resetPasswordHandler, "strict")