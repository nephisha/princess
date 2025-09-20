import { NextRequest } from "next/server"
import { WishlistService } from "@/lib/services/wishlist-service"
import { createAuthenticatedHandler, createErrorResponse, createSuccessResponse } from "@/lib/api-middleware"

interface RouteParams {
  params: {
    id: string
  }
}

// DELETE /api/wishlist/[id]/clear - Clear all items from wishlist
async function handleDelete(request: NextRequest & { user: any }, { params }: RouteParams) {
  try {
    // First check if wishlist exists and user owns it
    const wishlist = await WishlistService.getById(params.id, false)
    if (!wishlist) {
      return createErrorResponse('Wishlist not found', 404)
    }

    if (wishlist.customerId !== request.user.id) {
      return createErrorResponse('Access denied', 403)
    }

    await WishlistService.clearItems(params.id)

    return createSuccessResponse({ message: 'All items cleared from wishlist' })
  } catch (error) {
    console.error('Error clearing wishlist items:', error)
    return createErrorResponse('Failed to clear wishlist items', 500)
  }
}

export const DELETE = createAuthenticatedHandler(handleDelete, { rateLimit: "api" })