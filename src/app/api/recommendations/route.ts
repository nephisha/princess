import { NextRequest, NextResponse } from 'next/server';
import { RecommendationService } from '@/lib/services/recommendation-service';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    const { searchParams } = new URL(request.url);
    
    const type = searchParams.get('type') || 'personalized';
    const limit = parseInt(searchParams.get('limit') || '8');
    const excludeProductIds = searchParams.get('exclude')?.split(',') || [];
    const sessionId = searchParams.get('sessionId');
    const productId = searchParams.get('productId');

    let recommendations;

    switch (type) {
      case 'personalized':
        if (session?.user?.id) {
          recommendations = await RecommendationService.getPersonalizedRecommendations(
            session.user.id,
            { limit, excludeProductIds }
          );
        } else if (sessionId) {
          recommendations = await RecommendationService.getSessionBasedRecommendations(
            sessionId,
            { limit, excludeProductIds }
          );
        } else {
          recommendations = await RecommendationService.getTrendingProducts({
            limit,
            excludeProductIds,
          });
        }
        break;

      case 'related':
        if (!productId) {
          return NextResponse.json(
            { error: 'Product ID is required for related products' },
            { status: 400 }
          );
        }
        recommendations = await RecommendationService.getRelatedProducts(
          productId,
          { limit, excludeProductIds }
        );
        break;

      case 'trending':
        recommendations = await RecommendationService.getTrendingProducts({
          limit,
          excludeProductIds,
        });
        break;

      case 'product-page':
        if (!productId) {
          return NextResponse.json(
            { error: 'Product ID is required for product page recommendations' },
            { status: 400 }
          );
        }
        recommendations = await RecommendationService.getProductPageRecommendations(
          productId,
          session?.user?.id,
          sessionId || undefined
        );
        break;

      default:
        return NextResponse.json(
          { error: 'Invalid recommendation type' },
          { status: 400 }
        );
    }

    return NextResponse.json({
      success: true,
      data: recommendations,
      type,
    });
  } catch (error) {
    console.error('Error fetching recommendations:', error);
    return NextResponse.json(
      { error: 'Failed to fetch recommendations' },
      { status: 500 }
    );
  }
}