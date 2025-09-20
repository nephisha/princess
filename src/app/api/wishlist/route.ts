import { NextRequest } from "next/server"
import { WishlistService } from "@/lib/services/wishlist-service"
import { createAuthenticatedHandler, createErrorResponse, createSuccessResponse, createValidationErrorResponse } from "@/lib/api-middleware"
import { validateAndSanitize, createWishlistSchema, wishlistQuerySchema, formatValidationErrors } from "@/lib/validation"

// GET /api/wishlist - Get customer's wishlists
async function handleGet(request: NextRequest & { user: any }) {
  try {
    const { searchParams } = new URL(request.url)
    const queryData = {
      includeItems: searchParams.get('includeItems') === 'true',
      page: parseInt(searchParams.get('page') || '1'),
      limit: parseInt(searchParams.get('limit') || '20'),
    }

    const validation = validateAndSanitize(wishlistQuerySchema, queryData)
    if (!validation.success) {
      return createValidationErrorResponse(formatValidationErrors(validation.errors))
    }

    const { includeItems } = validation.data

    // For now, we'll use the user's email as customerId
    // In a real implementation, you'd have a proper customer ID mapping
    const customerId = request.user.id

    const wishlists = await WishlistService.getByCustomer(customerId, includeItems)

    return createSuccessResponse({
      wishlists,
      total: wishlists.length
    })
  } catch (error) {
    console.error('Error fetching wishlists:', error)
    return createErrorResponse('Failed to fetch wishlists', 500)
  }
}

// POST /api/wishlist - Create a new wishlist
async function handlePost(request: NextRequest & { user: any }) {
  try {
    const body = await request.json()
    
    const validation = validateAndSanitize(createWishlistSchema, body)
    if (!validation.success) {
      return createValidationErrorResponse(formatValidationErrors(validation.errors))
    }

    const customerId = request.user.id
    const wishlistData = {
      customerId,
      ...validation.data
    }

    const wishlist = await WishlistService.create(wishlistData)

    return createSuccessResponse(wishlist, 201)
  } catch (error) {
    console.error('Error creating wishlist:', error)
    if (error instanceof Error && error.message.includes('already exists')) {
      return createErrorResponse(error.message, 409)
    }
    return createErrorResponse('Failed to create wishlist', 500)
  }
}

export const GET = createAuthenticatedHandler(handleGet, { rateLimit: "api" })
export const POST = createAuthenticatedHandler(handlePost, { rateLimit: "api" })