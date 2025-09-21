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

// POST /api/wishlist/[id]/share - Generate shareable link for wishlist
export async function POST(request: NextRequest, { params }: RouteParams) {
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

    // Make wishlist public if it isn't already
    if (!wishlist.isPublic) {
      await WishlistService.update(params.id, { isPublic: true });
    }

    // Generate share URL
    const baseUrl = process.env.NEXTAUTH_URL || 'http://localhost:3000';
    const shareUrl = `${baseUrl}/wishlist/shared/${params.id}`;

    return NextResponse.json({
      success: true,
      shareUrl,
      message: 'Wishlist is now public and shareable',
    });
  } catch (error) {
    console.error('Error sharing wishlist:', error);
    return NextResponse.json({ error: 'Failed to share wishlist' }, { status: 500 });
  }
}

// GET /api/wishlist/[id]/share - Get share status
export async function GET(request: NextRequest, { params }: RouteParams) {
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

    const baseUrl = process.env.NEXTAUTH_URL || 'http://localhost:3000';
    const shareUrl = wishlist.isPublic ? `${baseUrl}/wishlist/shared/${params.id}` : null;

    return NextResponse.json({
      success: true,
      isPublic: wishlist.isPublic,
      shareUrl,
    });
  } catch (error) {
    console.error('Error getting share status:', error);
    return NextResponse.json({ error: 'Failed to get share status' }, { status: 500 });
  }
}