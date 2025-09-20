import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { withRateLimit, RateLimitType } from "@/lib/rate-limit"
import { preventXSS } from "@/lib/validation"

export interface ApiHandlerOptions {
  requireAuth?: boolean
  requireAdmin?: boolean
  rateLimit?: RateLimitType
  sanitizeInput?: boolean
}

export interface AuthenticatedRequest extends NextRequest {
  user?: {
    id: string
    email: string
    name: string
    role: string
  }
}

// Generic API handler wrapper with security features
export function createApiHandler(
  handler: (request: AuthenticatedRequest) => Promise<Response>,
  options: ApiHandlerOptions = {}
) {
  const {
    requireAuth = false,
    requireAdmin = false,
    rateLimit = "api",
    sanitizeInput = true,
  } = options

  const wrappedHandler = async (request: NextRequest): Promise<Response> => {
    try {
      // Create authenticated request object
      const authRequest = request as AuthenticatedRequest

      // Check authentication if required
      if (requireAuth || requireAdmin) {
        const session = await getServerSession(authOptions)
        
        if (!session || !session.user) {
          return NextResponse.json(
            { error: "Authentication required" },
            { status: 401 }
          )
        }

        // Check admin role if required
        if (requireAdmin && session.user.role !== "admin") {
          return NextResponse.json(
            { error: "Admin access required" },
            { status: 403 }
          )
        }

        // Add user to request
        authRequest.user = {
          id: session.user.id,
          email: session.user.email!,
          name: session.user.name!,
          role: session.user.role,
        }
      }

      // Sanitize input if enabled
      if (sanitizeInput && (request.method === "POST" || request.method === "PUT" || request.method === "PATCH")) {
        try {
          const body = await request.json()
          const sanitizedBody = preventXSS(body)
          
          // Create new request with sanitized body
          const sanitizedRequest = new Request(request.url, {
            method: request.method,
            headers: request.headers,
            body: JSON.stringify(sanitizedBody),
          }) as AuthenticatedRequest
          
          // Copy user info if it exists
          if (authRequest.user) {
            sanitizedRequest.user = authRequest.user
          }
          
          return await handler(sanitizedRequest)
        } catch (error) {
          // If JSON parsing fails, continue with original request
          return await handler(authRequest)
        }
      }

      return await handler(authRequest)
    } catch (error) {
      console.error("API handler error:", error)
      
      return NextResponse.json(
        { error: "Internal server error" },
        { status: 500 }
      )
    }
  }

  // Apply rate limiting if specified
  if (rateLimit) {
    return withRateLimit(wrappedHandler, rateLimit)
  }

  return wrappedHandler
}

// Convenience functions for common patterns
export function createAuthenticatedHandler(
  handler: (request: AuthenticatedRequest) => Promise<Response>,
  options: Omit<ApiHandlerOptions, "requireAuth"> = {}
) {
  return createApiHandler(handler, { ...options, requireAuth: true })
}

export function createAdminHandler(
  handler: (request: AuthenticatedRequest) => Promise<Response>,
  options: Omit<ApiHandlerOptions, "requireAuth" | "requireAdmin"> = {}
) {
  return createApiHandler(handler, { ...options, requireAuth: true, requireAdmin: true })
}

// Error response helpers
export function createErrorResponse(message: string, status: number = 400) {
  return NextResponse.json({ error: message }, { status })
}

export function createSuccessResponse(data: any, status: number = 200) {
  return NextResponse.json(data, { status })
}

// Validation response helper
export function createValidationErrorResponse(errors: Record<string, string>) {
  return NextResponse.json(
    { 
      error: "Validation failed", 
      details: errors 
    },
    { status: 400 }
  )
}