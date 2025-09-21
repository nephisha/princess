import { NextRequest } from "next/server"
import { WishlistService } from "@/lib/services/wishlist-service"
import { createAuthenticatedHandler, createErrorResponse, createSuccessResponse, createValidationErrorResponse, AuthenticatedRequest } from "@/lib/api-middleware"
import { validateAndSanitize, moveWishlistItemSchema, formatValidationErrors } from "@/lib/validation"

// POST /api/wishlist/move-item - Move item between wishlists
async function handlePost(request: AuthenticatedRequest) {
  try {
    const body = await request.json()

    const validation = validateAndSanitize(moveWishlistItemSchema, body)
    if (!validation.success) {
      return createValidationErrorResponse(formatValidationErrors(validation.errors))
    }

    const { fromWishlistId, toWishlistId, productId, size, color } = validation.data

    // Check if both wishlists exist and user owns them
    const [fromWishlist, toWishlist] = await Promise.all([
      WishlistService.getById(fromWishlistId, false),
      WishlistService.getById(toWishlistId, false)
    ])

    if (!fromWishlist) {
      return createErrorResponse('Source wishlist not found', 404)
    }

    if (!toWishlist) {
      return createErrorResponse('Destination wishlist not found', 404)
    }

    if (fromWishlist.customerId !== request.user?.id || toWishlist.customerId !== request.user?.id) {
      return createErrorResponse('Access denied', 403)
    }

    // Check if item exists in source wishlist
    const hasItem = await WishlistService.hasItem(fromWishlistId, productId, size, color)
    if (!hasItem) {
      return createErrorResponse('Item not found in source wishlist', 404)
    }

    // Check if item already exists in destination wishlist
    const existsInDestination = await WishlistService.hasItem(toWishlistId, productId, size, color)
    if (existsInDestination) {
      return createErrorResponse('Item already exists in destination wishlist', 409)
    }

    const movedItem = await WishlistService.moveItem(fromWishlistId, toWishlistId, productId, size, color)

    return createSuccessResponse(movedItem)
  } catch (error) {
    console.error('Error moving wishlist item:', error)
    return createErrorResponse('Failed to move wishlist item', 500)
  }
}

export const POST = createAuthenticatedHandler(handlePost, { rateLimit: "api" })