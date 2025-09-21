import { NextRequest } from "next/server"
import { WishlistService } from "@/lib/services/wishlist-service"
import { createAuthenticatedHandler, createErrorResponse, createSuccessResponse, createValidationErrorResponse, AuthenticatedRequest } from "@/lib/api-middleware"
import { validateAndSanitize, addToWishlistSchema, removeFromWishlistSchema, formatValidationErrors } from "@/lib/validation"

// POST /api/wishlist/[id]/items - Add item to wishlist
async function handlePost(request: AuthenticatedRequest) {
  try {
    // Extract wishlist ID from URL
    const url = new URL(request.url);
    const pathSegments = url.pathname.split('/');
    const id = pathSegments[pathSegments.length - 2]; // Get ID from path

    const body = await request.json()

    const validation = validateAndSanitize(addToWishlistSchema, body)
    if (!validation.success) {
      return createValidationErrorResponse(formatValidationErrors(validation.errors))
    }

    // First check if wishlist exists and user owns it
    const wishlist = await WishlistService.getById(id, false)
    if (!wishlist) {
      return createErrorResponse('Wishlist not found', 404)
    }

    if (wishlist.customerId !== request.user?.id) {
      return createErrorResponse('Access denied', 403)
    }

    // Check if item already exists
    const exists = await WishlistService.hasItem(
      id,
      validation.data.productId,
      validation.data.size,
      validation.data.color
    )

    if (exists) {
      return createErrorResponse('Item already exists in wishlist', 409)
    }

    const item = await WishlistService.addItem({
      wishlistId: id,
      ...validation.data
    })

    return createSuccessResponse(item, 201)
  } catch (error) {
    console.error('Error adding item to wishlist:', error)
    if (error instanceof Error && error.message.includes('already exists')) {
      return createErrorResponse(error.message, 409)
    }
    return createErrorResponse('Failed to add item to wishlist', 500)
  }
}

// DELETE /api/wishlist/[id]/items - Remove item from wishlist
async function handleDelete(request: AuthenticatedRequest) {
  try {
    // Extract wishlist ID from URL
    const url = new URL(request.url);
    const pathSegments = url.pathname.split('/');
    const id = pathSegments[pathSegments.length - 2]; // Get ID from path

    const body = await request.json()

    const validation = validateAndSanitize(removeFromWishlistSchema, body)
    if (!validation.success) {
      return createValidationErrorResponse(formatValidationErrors(validation.errors))
    }

    // First check if wishlist exists and user owns it
    const wishlist = await WishlistService.getById(id, false)
    if (!wishlist) {
      return createErrorResponse('Wishlist not found', 404)
    }

    if (wishlist.customerId !== request.user?.id) {
      return createErrorResponse('Access denied', 403)
    }

    await WishlistService.removeItem(
      id,
      validation.data.productId,
      validation.data.size,
      validation.data.color
    )

    return createSuccessResponse({ message: 'Item removed from wishlist' })
  } catch (error) {
    console.error('Error removing item from wishlist:', error)
    return createErrorResponse('Failed to remove item from wishlist', 500)
  }
}

export const POST = createAuthenticatedHandler(handlePost, { rateLimit: "api" })
export const DELETE = createAuthenticatedHandler(handleDelete, { rateLimit: "api" })