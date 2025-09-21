import { NextRequest } from "next/server"
import { WishlistService } from "@/lib/services/wishlist-service"
import { createApiHandler, createErrorResponse, createSuccessResponse, createValidationErrorResponse } from "@/lib/api-middleware"
import { validateAndSanitize, wishlistQuerySchema, formatValidationErrors } from "@/lib/validation"

// GET /api/wishlist/public - Get public wishlists (no authentication required)
async function handleGet(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const queryData = {
      page: parseInt(searchParams.get('page') || '1'),
      limit: parseInt(searchParams.get('limit') || '20'),
    }

    const validation = validateAndSanitize(wishlistQuerySchema.pick({ page: true, limit: true }), queryData)
    if (!validation.success) {
      return createValidationErrorResponse(formatValidationErrors(validation.errors))
    }

    const { page, limit } = validation.data
    const actualLimit = limit || 20 // Default limit

    const result = await WishlistService.getPublicWishlists({ page, limit: actualLimit })

    return createSuccessResponse({
      wishlists: result.wishlists,
      total: result.total,
      page,
      limit: actualLimit,
      totalPages: Math.ceil(result.total / actualLimit)
    })
  } catch (error) {
    console.error('Error fetching public wishlists:', error)
    return createErrorResponse('Failed to fetch public wishlists', 500)
  }
}

export const GET = createApiHandler(handleGet, { rateLimit: "api" })