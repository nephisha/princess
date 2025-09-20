import { NextRequest } from "next/server"
import { createApiHandler, createSuccessResponse, createValidationErrorResponse } from "@/lib/api-middleware"
import { contactFormSchema, validateAndSanitize } from "@/lib/validation"

const handler = createApiHandler(async (request: NextRequest) => {
  const body = await request.json()
  
  // Validate and sanitize contact form data
  const validation = validateAndSanitize(contactFormSchema, body)
  if (!validation.success) {
    const errors: Record<string, string> = {}
    validation.errors.errors.forEach((error) => {
      const path = error.path.join(".")
      errors[path] = error.message
    })
    return createValidationErrorResponse(errors)
  }
  
  const { name, email, subject, message } = validation.data
  
  // In production, this would send an email or save to database
  console.log("Contact form submission:", {
    name,
    email,
    subject,
    message,
    timestamp: new Date().toISOString(),
  })
  
  return createSuccessResponse({
    message: "Thank you for your message. We'll get back to you soon!",
  })
}, {
  rateLimit: "strict", // Strict rate limiting for contact forms
  sanitizeInput: true,
})

export { handler as POST }