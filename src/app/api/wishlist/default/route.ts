import { NextRequest } from "next/server"
import { WishlistService } from "@/lib/services/wishlist-service"
import { createAuthenticatedHandler, createErrorResponse, createSuccessResponse, AuthenticatedRequest } from "@/lib/api-middleware"

// GET /api/wishlist/default - Get customer's default wishlist
async function handleGet(request: AuthenticatedRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const includeItems = searchParams.get('includeItems') !== 'false' // default to true

    const customerId = request.user?.id
    if (!customerId) {
      return createErrorResponse('User not authenticated', 401)
    }

    const wishlist = await WishlistService.getDefaultWishlist(customerId, includeItems)

    return createSuccessResponse(wishlist)
  } catch (error) {
    console.error('Error fetching default wishlist:', error)
    return createErrorResponse('Failed to fetch default wishlist', 500)
  }
}

export const GET = createAuthenticatedHandler(handleGet, { rateLimit: "api" })