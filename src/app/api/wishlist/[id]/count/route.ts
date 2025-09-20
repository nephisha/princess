import { NextRequest } from "next/server"
import { WishlistService } from "@/lib/services/wishlist-service"
import { createAuthenticatedHandler, createErrorResponse, createSuccessResponse } from "@/lib/api-middleware"

interface RouteParams {
  params: {
    id: string
  }
}

// GET /api/wishlist/[id]/count - Get wishlist item count
async function handleGet(request: NextRequest & { user: any }, { params }: RouteParams) {
  try {
    // First check if wishlist exists and user owns it or it's public
    const wishlist = await WishlistService.getById(params.id, false)
    if (!wishlist) {
      return createErrorResponse('Wishlist not found', 404)
    }

    if (wishlist.customerId !== request.user.id && !wishlist.isPublic) {
      return createErrorResponse('Access denied', 403)
    }

    const count = await WishlistService.getItemCount(params.id)

    return createSuccessResponse({ count })
  } catch (error) {
    console.error('Error getting wishlist item count:', error)
    return createErrorResponse('Failed to get wishlist item count', 500)
  }
}

export const GET = createAuthenticatedHandler(handleGet, { rateLimit: "api" })