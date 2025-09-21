import { NextRequest } from "next/server"
import { WishlistService } from "@/lib/services/wishlist-service"
import { createAuthenticatedHandler, createErrorResponse, createSuccessResponse, AuthenticatedRequest } from "@/lib/api-middleware"

// GET /api/wishlist/search - Search items in customer's wishlists
async function handleGet(request: AuthenticatedRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const query = searchParams.get('q')

    if (!query || query.trim().length === 0) {
      return createErrorResponse('Search query is required', 400)
    }

    if (query.length > 200) {
      return createErrorResponse('Search query too long', 400)
    }

    const customerId = request.user?.id
    if (!customerId) {
      return createErrorResponse('User not authenticated', 401)
    }
    const items = await WishlistService.searchItems(customerId, query.trim())

    return createSuccessResponse({
      items,
      total: items.length,
      query: query.trim()
    })
  } catch (error) {
    console.error('Error searching wishlist items:', error)
    return createErrorResponse('Failed to search wishlist items', 500)
  }
}

export const GET = createAuthenticatedHandler(handleGet, { rateLimit: "api" })