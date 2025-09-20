import { NextRequest } from "next/server"
import { WishlistService } from "@/lib/services/wishlist-service"
import { createAuthenticatedHandler, createErrorResponse, createSuccessResponse, createValidationErrorResponse } from "@/lib/api-middleware"
import { validateAndSanitize, updateWishlistSchema, wishlistQuerySchema, formatValidationErrors } from "@/lib/validation"

interface RouteParams {
  params: {
    id: string
  }
}

// GET /api/wishlist/[id] - Get specific wishlist
async function handleGet(request: NextRequest & { user: any }, { params }: RouteParams) {
  try {
    const { searchParams } = new URL(request.url)
    const queryData = {
      includeItems: searchParams.get('includeItems') !== 'false', // default to true
    }

    const validation = validateAndSanitize(wishlistQuerySchema.pick({ includeItems: true }), queryData)
    if (!validation.success) {
      return createValidationErrorResponse(formatValidationErrors(validation.errors))
    }

    const { includeItems } = validation.data

    const wishlist = await WishlistService.getById(params.id, includeItems)

    if (!wishlist) {
      return createErrorResponse('Wishlist not found', 404)
    }

    // Check if user owns this wishlist or if it's public
    if (wishlist.customerId !== request.user.id && !wishlist.isPublic) {
      return createErrorResponse('Access denied', 403)
    }

    return createSuccessResponse(wishlist)
  } catch (error) {
    console.error('Error fetching wishlist:', error)
    return createErrorResponse('Failed to fetch wishlist', 500)
  }
}

// PUT /api/wishlist/[id] - Update wishlist
async function handlePut(request: NextRequest & { user: any }, { params }: RouteParams) {
  try {
    const body = await request.json()
    
    const validation = validateAndSanitize(updateWishlistSchema, body)
    if (!validation.success) {
      return createValidationErrorResponse(formatValidationErrors(validation.errors))
    }

    // First check if wishlist exists and user owns it
    const existingWishlist = await WishlistService.getById(params.id, false)
    if (!existingWishlist) {
      return createErrorResponse('Wishlist not found', 404)
    }

    if (existingWishlist.customerId !== request.user.id) {
      return createErrorResponse('Access denied', 403)
    }

    const updatedWishlist = await WishlistService.update(params.id, validation.data)

    return createSuccessResponse(updatedWishlist)
  } catch (error) {
    console.error('Error updating wishlist:', error)
    return createErrorResponse('Failed to update wishlist', 500)
  }
}

// DELETE /api/wishlist/[id] - Delete wishlist
async function handleDelete(request: NextRequest & { user: any }, { params }: RouteParams) {
  try {
    // First check if wishlist exists and user owns it
    const existingWishlist = await WishlistService.getById(params.id, false)
    if (!existingWishlist) {
      return createErrorResponse('Wishlist not found', 404)
    }

    if (existingWishlist.customerId !== request.user.id) {
      return createErrorResponse('Access denied', 403)
    }

    // Don't allow deletion of default wishlist if it's the only one
    if (existingWishlist.isDefault) {
      const userWishlists = await WishlistService.getByCustomer(request.user.id, false)
      if (userWishlists.length === 1) {
        return createErrorResponse('Cannot delete the only wishlist', 400)
      }
    }

    await WishlistService.delete(params.id)

    return createSuccessResponse({ message: 'Wishlist deleted successfully' })
  } catch (error) {
    console.error('Error deleting wishlist:', error)
    return createErrorResponse('Failed to delete wishlist', 500)
  }
}

export const GET = createAuthenticatedHandler(handleGet, { rateLimit: "api" })
export const PUT = createAuthenticatedHandler(handlePut, { rateLimit: "api" })
export const DELETE = createAuthenticatedHandler(handleDelete, { rateLimit: "api" })