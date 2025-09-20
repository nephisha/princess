import { NextRequest } from "next/server"
import { WishlistService } from "@/lib/services/wishlist-service"
import { createAuthenticatedHandler, createErrorResponse, createSuccessResponse, createValidationErrorResponse } from "@/lib/api-middleware"
import { validateAndSanitize, addToWishlistSchema, removeFromWishlistSchema, formatValidationErrors } from "@/lib/validation"

// POST /api/wishlist/default/items - Add item to default wishlist
async function handlePost(request: NextRequest & { user: any }) {
  try {
    const body = await request.json()
    
    const validation = validateAndSanitize(addToWishlistSchema, body)
    if (!validation.success) {
      return createValidationErrorResponse(formatValidationErrors(validation.errors))
    }

    const customerId = request.user.id
    
    const item = await WishlistService.addToDefault(
      customerId,
      validation.data.productId,
      validation.data.size,
      validation.data.color
    )

    return createSuccessResponse(item, 201)
  } catch (error) {
    console.error('Error adding item to default wishlist:', error)
    if (error instanceof Error && error.message.includes('already exists')) {
      return createErrorResponse(error.message, 409)
    }
    return createErrorResponse('Failed to add item to default wishlist', 500)
  }
}

// DELETE /api/wishlist/default/items - Remove item from default wishlist
async function handleDelete(request: NextRequest & { user: any }) {
  try {
    const body = await request.json()
    
    const validation = validateAndSanitize(removeFromWishlistSchema, body)
    if (!validation.success) {
      return createValidationErrorResponse(formatValidationErrors(validation.errors))
    }

    const customerId = request.user.id
    
    await WishlistService.removeFromDefault(
      customerId,
      validation.data.productId,
      validation.data.size,
      validation.data.color
    )

    return createSuccessResponse({ message: 'Item removed from default wishlist' })
  } catch (error) {
    console.error('Error removing item from default wishlist:', error)
    return createErrorResponse('Failed to remove item from default wishlist', 500)
  }
}

export const POST = createAuthenticatedHandler(handlePost, { rateLimit: "api" })
export const DELETE = createAuthenticatedHandler(handleDelete, { rateLimit: "api" })