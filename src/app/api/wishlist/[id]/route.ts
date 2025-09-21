import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { CustomerService } from '@/lib/services/customer-service';
import { WishlistService } from '@/lib/services/wishlist-service';

interface RouteParams {
  params: {
    id: string;
  };
}

// GET /api/wishlist/[id] - Get specific wishlist
export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const includeItems = searchParams.get('includeItems') === 'true';

    // Get customer
    const customer = await CustomerService.getByEmail(session.user.email);
    if (!customer) {
      return NextResponse.json({ error: 'Customer not found' }, { status: 404 });
    }

    // Get wishlist
    const wishlist = await WishlistService.getById(params.id, includeItems);

    if (!wishlist) {
      return NextResponse.json({ error: 'Wishlist not found' }, { status: 404 });
    }

    // Check ownership
    if (wishlist.customerId !== customer.id && !wishlist.isPublic) {
      return NextResponse.json({ error: 'Access denied' }, { status: 403 });
    }

    return NextResponse.json({
      success: true,
      wishlist,
    });
  } catch (error) {
    console.error('Error fetching wishlist:', error);
    return NextResponse.json({ error: 'Failed to fetch wishlist' }, { status: 500 });
  }
}

// PATCH /api/wishlist/[id] - Update wishlist
export async function PATCH(request: NextRequest, { params }: RouteParams) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { name, isPublic } = body;

    // Get customer
    const customer = await CustomerService.getByEmail(session.user.email);
    if (!customer) {
      return NextResponse.json({ error: 'Customer not found' }, { status: 404 });
    }

    // Get wishlist to check ownership
    const existingWishlist = await WishlistService.getById(params.id, false);
    if (!existingWishlist) {
      return NextResponse.json({ error: 'Wishlist not found' }, { status: 404 });
    }

    if (existingWishlist.customerId !== customer.id) {
      return NextResponse.json({ error: 'Access denied' }, { status: 403 });
    }

    // Update wishlist
    const updatedWishlist = await WishlistService.update(params.id, {
      name,
      isPublic,
    });

    return NextResponse.json({
      success: true,
      wishlist: updatedWishlist,
    });
  } catch (error) {
    console.error('Error updating wishlist:', error);
    return NextResponse.json({ error: 'Failed to update wishlist' }, { status: 500 });
  }
}

// DELETE /api/wishlist/[id] - Delete wishlist
export async function DELETE(request: NextRequest, { params }: RouteParams) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Get customer
    const customer = await CustomerService.getByEmail(session.user.email);
    if (!customer) {
      return NextResponse.json({ error: 'Customer not found' }, { status: 404 });
    }

    // Get wishlist to check ownership
    const wishlist = await WishlistService.getById(params.id, false);
    if (!wishlist) {
      return NextResponse.json({ error: 'Wishlist not found' }, { status: 404 });
    }

    if (wishlist.customerId !== customer.id) {
      return NextResponse.json({ error: 'Access denied' }, { status: 403 });
    }

    // Prevent deletion of default wishlist
    if (wishlist.isDefault) {
      return NextResponse.json({
        error: 'Cannot delete default wishlist'
      }, { status: 400 });
    }

    // Delete wishlist
    await WishlistService.delete(params.id);

    return NextResponse.json({
      success: true,
      message: 'Wishlist deleted successfully',
    });
  } catch (error) {
    console.error('Error deleting wishlist:', error);
    return NextResponse.json({ error: 'Failed to delete wishlist' }, { status: 500 });
  }
}