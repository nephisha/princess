import { NextRequest, NextResponse } from "next/server"
import { z } from "zod"
import { VerificationTokenService } from "@/lib/verification-tokens"
import { findUserByEmail } from "@/lib/auth"
import { prisma } from "@/lib/database"

const verifyEmailSchema = z.object({
  token: z.string().min(1, "Verification token is required"),
})

const sendVerificationSchema = z.object({
  email: z.string().email("Invalid email address"),
})

async function verifyUserEmail(userId: string): Promise<boolean> {
  try {
    await prisma.user.update({
      where: { id: userId },
      data: {
        emailVerified: true,
        updatedAt: new Date()
      }
    })
    return true
  } catch (error) {
    console.error("Error verifying user email:", error)
    return false
  }
}

// Verify email with token
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()

    // Validate input data
    const validatedData = verifyEmailSchema.parse(body)

    // Check if token exists and is valid
    const tokenData = await VerificationTokenService.getTokenData(validatedData.token)
    if (!tokenData) {
      return NextResponse.json(
        { error: "Invalid or expired verification token" },
        { status: 400 }
      )
    }

    // Verify user email
    const success = await verifyUserEmail(tokenData.userId)
    if (!success) {
      return NextResponse.json(
        { error: "User not found" },
        { status: 404 }
      )
    }

    // Mark token as used and clean up user's verification tokens
    await VerificationTokenService.markTokenAsUsed(validatedData.token)
    await VerificationTokenService.deleteUserTokens(tokenData.userId)

    // Send welcome email
    try {
      // Get user details for welcome email
      const user = await findUserByEmail(tokenData.email)
      if (user) {
        const { EmailService } = await import("@/lib/services/email-service")
        await EmailService.sendWelcomeEmail(user.email, user.email)
      }
    } catch (emailError) {
      console.error("Failed to send welcome email:", emailError)
      // Don't fail verification if welcome email fails
    }

    return NextResponse.json({
      message: "Email verified successfully"
    })

  } catch (error) {
    console.error("Email verification error:", error)

    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Invalid verification token" },
        { status: 400 }
      )
    }

    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}

// Send verification email
export async function PUT(request: NextRequest) {
  try {
    const body = await request.json()

    // Validate input data
    const validatedData = sendVerificationSchema.parse(body)

    // Find user by email
    const user = await findUserByEmail(validatedData.email)
    if (!user) {
      return NextResponse.json(
        { error: "User not found" },
        { status: 404 }
      )
    }

    // Check if user is already verified
    if (user.emailVerified) {
      return NextResponse.json(
        { error: "Email is already verified" },
        { status: 400 }
      )
    }

    // Delete any existing verification tokens for this user
    await VerificationTokenService.deleteUserTokens(user.id)

    // Generate new verification token
    const verificationToken = await VerificationTokenService.createToken(user.id, user.email)

    // In production, send email with verification link
    console.log(`Email verification token for ${user.email}: ${verificationToken}`)
    console.log(`Verification link: ${process.env.NEXTAUTH_URL}/auth/verify-email?token=${verificationToken}`)

    return NextResponse.json({
      message: "Verification email sent successfully"
    })

  } catch (error) {
    console.error("Send verification email error:", error)

    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Invalid email address" },
        { status: 400 }
      )
    }

    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}

