import { NextRequest, NextResponse } from "next/server"
import { findUserByEmail } from "@/lib/auth"
import { forgotPasswordSchema, validateAndSanitize, formatValidationErrors } from "@/lib/validation"
import { withRateLimit } from "@/lib/rate-limit"
import { ResetTokenService } from "@/lib/reset-tokens"

async function forgotPasswordHandler(request: NextRequest) {
  try {
    const body = await request.json()
    
    // Validate and sanitize input data
    const validation = validateAndSanitize(forgotPasswordSchema, body)
    if (!validation.success) {
      return NextResponse.json(
        { 
          error: "Invalid email address", 
          details: formatValidationErrors(validation.errors) 
        },
        { status: 400 }
      )
    }
    
    const validatedData = validation.data
    
    // Find user by email
    const user = await findUserByEmail(validatedData.email)
    if (!user) {
      // Don't reveal if user exists or not for security
      return NextResponse.json({
        message: "If an account with that email exists, we've sent a password reset link."
      })
    }
    
    // Delete any existing reset tokens for this user
    await ResetTokenService.deleteUserTokens(user.id)
    
    // Generate new reset token
    const resetToken = await ResetTokenService.createToken(user.id)
    
    // In production, send email with reset link
    console.log(`Password reset token for ${user.email}: ${resetToken}`)
    console.log(`Reset link: ${process.env.NEXTAUTH_URL}/auth/reset-password?token=${resetToken}`)
    
    return NextResponse.json({
      message: "If an account with that email exists, we've sent a password reset link."
    })
    
  } catch (error) {
    console.error("Forgot password error:", error)
    
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}

// Apply strict rate limiting to forgot password endpoint
export const POST = withRateLimit(forgotPasswordHandler, "strict")