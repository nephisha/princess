import { withAuth } from "next-auth/middleware"
import { NextResponse } from "next/server"

export default withAuth(
  function middleware(req) {
    const token = req.nextauth.token
    const isAdminRoute = req.nextUrl.pathname.startsWith("/admin")
    const isAuthRoute = req.nextUrl.pathname.startsWith("/auth")
    const isApiAuthRoute = req.nextUrl.pathname.startsWith("/api/auth")

    // Allow auth routes and API auth routes
    if (isAuthRoute || isApiAuthRoute) {
      return NextResponse.next()
    }

    // Protect admin routes
    if (isAdminRoute) {
      // Check if user is authenticated
      if (!token) {
        const signInUrl = new URL("/auth/signin", req.url)
        signInUrl.searchParams.set("callbackUrl", req.nextUrl.pathname)
        return NextResponse.redirect(signInUrl)
      }

      // Check if user has admin role
      if (token.role !== "admin") {
        // Redirect non-admin users to unauthorized page
        const unauthorizedUrl = new URL("/unauthorized", req.url)
        return NextResponse.redirect(unauthorizedUrl)
      }
    }

    return NextResponse.next()
  },
  {
    callbacks: {
      authorized: ({ token, req }) => {
        const isAdminRoute = req.nextUrl.pathname.startsWith("/admin")
        const isAuthRoute = req.nextUrl.pathname.startsWith("/auth")
        const isApiAuthRoute = req.nextUrl.pathname.startsWith("/api/auth")

        // Allow auth routes and API auth routes
        if (isAuthRoute || isApiAuthRoute) {
          return true
        }

        // For admin routes, require authentication
        if (isAdminRoute) {
          return !!token
        }

        // Allow all other routes
        return true
      },
    },
  }
)

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public folder
     */
    "/((?!_next/static|_next/image|favicon.ico|public/).*)",
  ],
}