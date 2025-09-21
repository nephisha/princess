import { NextRequest } from "next/server"
import { WishlistService } from "@/lib/services/wishlist-service"
import { createAuthenticatedHandler, createErrorResponse, createSuccessResponse, createValidationErrorResponse, AuthenticatedRequest } from "@/lib/api-middleware"
import { validateAndSanitize, formatValidationErrors } from "@/lib/validation"
import { z } from "zod"

// Schema for sync data
const syncWishlistSchema = z.object({
  items: z.array(z.object({
    productId: z.string().min(1, "Product ID is required"),
    size: z.string().max(10).optional(),
    color: z.string().max(50).optional(),
    addedAt: z.string().datetime().optional()
  })).max(1000, "Too many items to sync")
})

// POST /api/wishlist/sync - Sync wishlist items for authenticated user
async function handlePost(request: AuthenticatedRequest) {
  try {
    const body = await request.json()

    const validation = validateAndSanitize(syncWishlistSchema, body)
    if (!validation.success) {
      return createValidationErrorResponse(formatValidationErrors(validation.errors))
    }

    const customerId = request.user?.id
    if (!customerId) {
      return createErrorResponse('User not authenticated', 401)
    }

    const { items } = validation.data

    // Get or create default wishlist
    const defaultWishlist = await WishlistService.getDefaultWishlist(customerId, true)

    // Track sync results
    const syncResults = {
      added: 0,
      skipped: 0,
      errors: [] as string[]
    }

    // Process each item
    for (const item of items) {
      try {
        // Check if item already exists
        const exists = await WishlistService.hasItem(
          defaultWishlist.id,
          item.productId,
          item.size,
          item.color
        )

        if (exists) {
          syncResults.skipped++
          continue
        }

        // Add item to wishlist
        await WishlistService.addItem({
          wishlistId: defaultWishlist.id,
          productId: item.productId,
          size: item.size,
          color: item.color
        })

        syncResults.added++
      } catch (error) {
        console.error(`Error syncing item ${item.productId}:`, error)
        syncResults.errors.push(`Failed to sync item ${item.productId}`)
      }
    }

    // Get updated wishlist
    const updatedWishlist = await WishlistService.getById(defaultWishlist.id, true)

    return createSuccessResponse({
      wishlist: updatedWishlist,
      syncResults,
      message: `Sync completed: ${syncResults.added} items added, ${syncResults.skipped} items skipped`
    })
  } catch (error) {
    console.error('Error syncing wishlist:', error)
    return createErrorResponse('Failed to sync wishlist', 500)
  }
}

// GET /api/wishlist/sync - Get sync status and last sync time
async function handleGet(request: AuthenticatedRequest) {
  try {
    const customerId = request.user?.id
    if (!customerId) {
      return createErrorResponse('User not authenticated', 401)
    }

    // Get default wishlist with items
    const defaultWishlist = await WishlistService.getDefaultWishlist(customerId, true)

    const syncStatus = {
      lastSyncTime: defaultWishlist.updatedAt,
      itemCount: defaultWishlist.items?.length || 0,
      wishlistId: defaultWishlist.id,
      canSync: true
    }

    return createSuccessResponse(syncStatus)
  } catch (error) {
    console.error('Error getting sync status:', error)
    return createErrorResponse('Failed to get sync status', 500)
  }
}

export const POST = createAuthenticatedHandler(handlePost, { rateLimit: "api" })
export const GET = createAuthenticatedHandler(handleGet, { rateLimit: "api" })