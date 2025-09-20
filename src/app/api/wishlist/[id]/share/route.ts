import { NextRequest } from "next/server"
import { WishlistService } from "@/lib/services/wishlist-service"
import { createAuthenticatedHandler, createErrorResponse, createSuccessResponse } from "@/lib/api-middleware"

interface RouteParams {
  params: {
    id: string
  }
}

// GET /api/wishlist/[id]/share - Get shareable link for wishlist
async function handleGet(request: NextRequest & { user: any }, { params }: RouteParams) {
  try {
    // First check if wishlist exists and user owns it
    const wishlist = await WishlistService.getById(params.id, false)
    if (!wishlist) {
      return createErrorResponse('Wishlist not found', 404)
    }

    if (wishlist.customerId !== request.user.id) {
      return createErrorResponse('Access denied', 403)
    }

    if (!wishlist.isPublic) {
      return createErrorResponse('Wishlist must be public to share', 400)
    }

    // Generate shareable URL
    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'
    const shareUrl = `${baseUrl}/wishlist/shared/${params.id}`

    return createSuccessResponse({
      shareUrl,
      wishlistId: params.id,
      wishlistName: wishlist.name,
      isPublic: wishlist.isPublic
    })
  } catch (error) {
    console.error('Error generating share link:', error)
    return createErrorResponse('Failed to generate share link', 500)
  }
}

// POST /api/wishlist/[id]/share - Toggle wishlist public status for sharing
async function handlePost(request: NextRequest & { user: any }, { params }: RouteParams) {
  try {
    const body = await request.json()
    const { isPublic } = body

    if (typeof isPublic !== 'boolean') {
      return createErrorResponse('isPublic must be a boolean', 400)
    }

    // First check if wishlist exists and user owns it
    const wishlist = await WishlistService.getById(params.id, false)
    if (!wishlist) {
      return createErrorResponse('Wishlist not found', 404)
    }

    if (wishlist.customerId !== request.user.id) {
      return createErrorResponse('Access denied', 403)
    }

    // Update wishlist public status
    const updatedWishlist = await WishlistService.update(params.id, { isPublic })

    let shareUrl = null
    if (isPublic) {
      const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'
      shareUrl = `${baseUrl}/wishlist/shared/${params.id}`
    }

    return createSuccessResponse({
      wishlist: updatedWishlist,
      shareUrl,
      message: isPublic ? 'Wishlist is now public and shareable' : 'Wishlist is now private'
    })
  } catch (error) {
    console.error('Error updating wishlist sharing status:', error)
    return createErrorResponse('Failed to update wishlist sharing status', 500)
  }
}

export const GET = createAuthenticatedHandler(handleGet, { rateLimit: "api" })
export const POST = createAuthenticatedHandler(handlePost, { rateLimit: "api" })