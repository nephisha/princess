import { NextRequest, NextResponse } from 'next/server';
import { RecentlyViewedService } from '@/lib/services/recently-viewed-service';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    const { searchParams } = new URL(request.url);
    
    const customerId = session?.user?.id;
    const sessionId = searchParams.get('sessionId');
    const limit = parseInt(searchParams.get('limit') || '10');

    if (!customerId && !sessionId) {
      return NextResponse.json(
        { error: 'Customer ID or session ID required' },
        { status: 400 }
      );
    }

    const recentlyViewed = await RecentlyViewedService.getRecentlyViewed(
      customerId,
      sessionId || undefined,
      limit
    );

    return NextResponse.json({
      success: true,
      data: recentlyViewed,
    });
  } catch (error) {
    console.error('Error fetching recently viewed products:', error);
    return NextResponse.json(
      { error: 'Failed to fetch recently viewed products' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    const body = await request.json();
    
    const { productId, sessionId } = body;
    const customerId = session?.user?.id;

    if (!productId) {
      return NextResponse.json(
        { error: 'Product ID is required' },
        { status: 400 }
      );
    }

    if (!customerId && !sessionId) {
      return NextResponse.json(
        { error: 'Customer ID or session ID required' },
        { status: 400 }
      );
    }

    await RecentlyViewedService.trackView(productId, customerId, sessionId);

    return NextResponse.json({
      success: true,
      message: 'Product view tracked successfully',
    });
  } catch (error) {
    console.error('Error tracking product view:', error);
    return NextResponse.json(
      { error: 'Failed to track product view' },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    const { searchParams } = new URL(request.url);
    
    const customerId = session?.user?.id;
    const sessionId = searchParams.get('sessionId');
    const productId = searchParams.get('productId');

    if (!customerId && !sessionId) {
      return NextResponse.json(
        { error: 'Customer ID or session ID required' },
        { status: 400 }
      );
    }

    if (productId) {
      // Remove specific product
      await RecentlyViewedService.removeProduct(productId, customerId, sessionId || undefined);
    } else {
      // Clear all recently viewed
      await RecentlyViewedService.clearRecentlyViewed(customerId, sessionId || undefined);
    }

    return NextResponse.json({
      success: true,
      message: productId ? 'Product removed from recently viewed' : 'Recently viewed cleared',
    });
  } catch (error) {
    console.error('Error removing recently viewed:', error);
    return NextResponse.json(
      { error: 'Failed to remove recently viewed' },
      { status: 500 }
    );
  }
}