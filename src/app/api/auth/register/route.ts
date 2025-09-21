import { NextRequest, NextResponse } from "next/server"
import { findUserByEmail } from "@/lib/auth"
import { CustomerService } from "@/lib/services/customer-service"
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

    // Check if user already exists (check both users and customers tables)
    const existingUser = await findUserByEmail(validatedData.email)
    if (existingUser) {
      return NextResponse.json(
        { error: "User with this email already exists" },
        { status: 400 }
      )
    }

    // Create new customer
    const newCustomer = await CustomerService.create({
      email: validatedData.email,
      password: validatedData.password,
      firstName: validatedData.firstName,
      lastName: validatedData.lastName,
      phone: validatedData.phone,
    })

    // Generate and send verification email
    try {
      const verificationToken = await VerificationTokenService.createToken(newCustomer.id, newCustomer.email)
      const verificationUrl = `${process.env.NEXTAUTH_URL}/auth/verify-email?token=${verificationToken}`

      // Import EmailService dynamically to avoid issues
      const { EmailService } = await import("@/lib/services/email-service")

      await EmailService.sendVerificationEmail({
        name: `${newCustomer.firstName} ${newCustomer.lastName}`,
        email: newCustomer.email,
        verificationUrl,
      })

      console.log(`Verification email sent to ${newCustomer.email}`)
    } catch (emailError) {
      console.error("Failed to send verification email:", emailError)
      // Don't fail registration if email sending fails
    }

    // Return success response (exclude password)
    return NextResponse.json({
      message: "Account created successfully. Please check your email to verify your account.",
      user: {
        id: newCustomer.id,
        email: newCustomer.email,
        firstName: newCustomer.firstName,
        lastName: newCustomer.lastName,
        emailVerified: newCustomer.emailVerified,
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