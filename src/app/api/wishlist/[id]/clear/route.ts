import { NextRequest, NextResponse } from "next/server"
import { WishlistService } from "@/lib/services/wishlist-service"
import { withRateLimit } from "@/lib/rate-limit"
import { createErrorResponse, createSuccessResponse } from "@/lib/api-middleware"

interface RouteParams {
  params: {
    id: string
  }
}

// DELETE /api/wishlist/[id]/clear - Clear all items from wishlist
async function handleDelete(request: NextRequest, { params }: RouteParams) {
  try {
    // Get session for authentication
    const { getServerSession } = await import('next-auth')
    const { authOptions } = await import('@/lib/auth')
    const session = await getServerSession(authOptions)

    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // First check if wishlist exists and user owns it
    const wishlist = await WishlistService.getById(params.id, false)
    if (!wishlist) {
      return createErrorResponse('Wishlist not found', 404)
    }

    // Get customer to check ownership
    const { CustomerService } = await import('@/lib/services/customer-service')
    const customer = await CustomerService.getByEmail(session.user.email)

    if (!customer || wishlist.customerId !== customer.id) {
      return createErrorResponse('Access denied', 403)
    }

    await WishlistService.clearItems(params.id)

    return createSuccessResponse({ message: 'All items cleared from wishlist' })
  } catch (error) {
    console.error('Error clearing wishlist items:', error)
    return createErrorResponse('Failed to clear wishlist items', 500)
  }
}

export const DELETE = withRateLimit(async (request: NextRequest) => {
  const url = new URL(request.url);
  const pathParts = url.pathname.split('/');
  const id = pathParts[pathParts.length - 2]; // Get the id from /api/wishlist/[id]/clear
  if (!id) {
    return NextResponse.json({ error: 'Wishlist ID is required' }, { status: 400 });
  }
  return handleDelete(request as any, { params: { id } });
}, "api")