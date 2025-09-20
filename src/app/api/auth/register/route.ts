import { NextRequest, NextResponse } from "next/server"
import { createUser, findUserByEmail } from "@/lib/auth"
import { registerSchema, validateAndSanitize, formatValidationErrors } from "@/lib/validation"
import { withRateLimit } from "@/lib/rate-limit"
import { VerificationTokenService } from "@/lib/verification-tokens"

async function registerHandler(request: NextRequest) {
  try {
    const body = await request.json()
    
    // Validate and sanitize input data
    const validation = validateAndSanitize(registerSchema, body)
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
    
    // Check if user already exists
    const existingUser = await findUserByEmail(validatedData.email)
    if (existingUser) {
      return NextResponse.json(
        { error: "User with this email already exists" },
        { status: 400 }
      )
    }
    
    // Create new user
    const newUser = await createUser({
      ...validatedData,
      role: validatedData.role || "customer"
    })
    
    // Generate and send verification email
    try {
      const verificationToken = await VerificationTokenService.createToken(newUser.id, newUser.email)
      
      // In production, send email with verification link
      console.log(`Email verification token for ${newUser.email}: ${verificationToken}`)
      console.log(`Verification link: ${process.env.NEXTAUTH_URL}/auth/verify-email?token=${verificationToken}`)
    } catch (emailError) {
      console.error("Failed to send verification email:", emailError)
      // Don't fail registration if email sending fails
    }
    
    // Return success response (exclude password)
    return NextResponse.json({
      message: "User created successfully. Please check your email to verify your account.",
      user: {
        id: newUser.id,
        email: newUser.email,
        role: newUser.role,
        emailVerified: newUser.emailVerified,
      }
    }, { status: 201 })
    
  } catch (error) {
    console.error("Registration error:", error)
    
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}

// Apply rate limiting to the registration endpoint
export const POST = withRateLimit(registerHandler, "auth")