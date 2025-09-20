import { NextRequest, NextResponse } from 'next/server';
import { ProductReviewService } from '@/lib/services/product-review-service';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const resolvedParams = await params;
  try {
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');
    const rating = searchParams.get('rating') ? parseInt(searchParams.get('rating')!) : undefined;
    const sortBy = searchParams.get('sortBy') as 'newest' | 'oldest' | 'rating_high' | 'rating_low' | 'helpful' || 'newest';

    const { reviews, total } = await ProductReviewService.getProductReviews(
      resolvedParams.id,
      { page, limit, rating, sortBy }
    );

    const stats = await ProductReviewService.getProductRatingStats(resolvedParams.id);

    return NextResponse.json({
      success: true,
      data: {
        reviews,
        total,
        stats,
        pagination: {
          page,
          limit,
          totalPages: Math.ceil(total / limit),
        },
      },
    });
  } catch (error) {
    console.error('Error fetching product reviews:', error);
    return NextResponse.json(
      { error: 'Failed to fetch product reviews' },
      { status: 500 }
    );
  }
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const resolvedParams = await params;
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { rating, title, comment, orderId } = body;

    if (!rating || rating < 1 || rating > 5) {
      return NextResponse.json(
        { error: 'Rating must be between 1 and 5' },
        { status: 400 }
      );
    }

    // Check if customer can review this product
    const canReview = await ProductReviewService.canCustomerReview(
      resolvedParams.id,
      session.user.id
    );

    if (!canReview.canReview) {
      return NextResponse.json(
        { error: canReview.reason },
        { status: 400 }
      );
    }

    const review = await ProductReviewService.createReview({
      productId: resolvedParams.id,
      customerId: session.user.id,
      orderId: orderId || canReview.orderId,
      rating,
      title,
      comment,
    });

    return NextResponse.json({
      success: true,
      data: review,
      message: 'Review submitted successfully. It will be visible after approval.',
    });
  } catch (error) {
    console.error('Error creating product review:', error);
    
    if (error instanceof Error && error.message.includes('already reviewed')) {
      return NextResponse.json(
        { error: 'You have already reviewed this product' },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { error: 'Failed to create review' },
      { status: 500 }
    );
  }
}