import { NextRequest, NextResponse } from 'next/server';
import { RecentlyViewedService } from '@/lib/services/recently-viewed-service';
import { createApiHandler, createErrorResponse, createSuccessResponse } from '@/lib/api-middleware';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

// Helper function to format price in Indian Rupees
function formatINRPrice(price: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(price);
}

// Helper function to get inventory status
function getInventoryStatus(inventory: any[]): {
  status: 'in_stock' | 'low_stock' | 'out_of_stock';
  totalQuantity: number;
} {
  if (!inventory || inventory.length === 0) {
    return {
      status: 'out_of_stock',
      totalQuantity: 0
    };
  }

  const totalQuantity = inventory.reduce((sum, inv) => sum + inv.quantity, 0);

  let status: 'in_stock' | 'low_stock' | 'out_of_stock';
  if (totalQuantity === 0) {
    status = 'out_of_stock';
  } else if (totalQuantity <= 5) {
    status = 'low_stock';
  } else {
    status = 'in_stock';
  }

  return {
    status,
    totalQuantity
  };
}

// Enhanced product formatter for API response
function formatProductForAPI(product: any) {
  const inventoryStatus = getInventoryStatus(product.inventory || []);

  return {
    id: product.id,
    name: product.name,
    description: product.description || '',
    price: product.price,
    formattedPrice: formatINRPrice(product.price),
    currency: 'INR',
    images: Array.isArray(product.images) ? product.images : [],
    category: product.category,
    sizes: Array.isArray(product.sizes) ? product.sizes : [],
    colors: Array.isArray(product.colors) ? product.colors : [],
    featured: product.featured,
    active: product.active,
    inventory: inventoryStatus,
    viewedAt: product.viewedAt,
    createdAt: product.createdAt,
    updatedAt: product.updatedAt
  };
}

async function handleGetRecentlyViewed(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const limit = parseInt(searchParams.get('limit') || '10');
    const excludeProductId = searchParams.get('exclude');

    // Get session for customer ID
    const session = await getServerSession(authOptions);
    const customerId = session?.user?.id;

    // Get session ID from cookies if no customer ID
    const sessionId = !customerId ? request.cookies.get('session-id')?.value : undefined;

    if (!customerId && !sessionId) {
      return createSuccessResponse({
        success: true,
        products: [],
        total: 0,
        currency: 'INR',
        meta: {
          timestamp: new Date().toISOString(),
          version: '1.0'
        }
      });
    }

    // Get recently viewed products
    const recentlyViewed = await RecentlyViewedService.getRecentlyViewed(
      customerId,
      sessionId,
      excludeProductId ? limit + 1 : limit
    );

    // Filter out excluded product if specified
    const filteredProducts = excludeProductId
      ? recentlyViewed.filter(item => item.product.id !== excludeProductId)
      : recentlyViewed;

    // Take only the requested limit after filtering
    const limitedProducts = filteredProducts.slice(0, limit);

    // Format products for API response
    const formattedProducts = limitedProducts.map(item => ({
      ...formatProductForAPI(item.product),
      viewedAt: item.viewedAt
    }));

    return createSuccessResponse({
      success: true,
      products: formattedProducts,
      total: formattedProducts.length,
      currency: 'INR',
      meta: {
        customerId,
        sessionId,
        excludedProductId: excludeProductId,
        timestamp: new Date().toISOString(),
        version: '1.0'
      }
    });
  } catch (error) {
    console.error('Error fetching recently viewed products:', error);
    return createErrorResponse('Failed to fetch recently viewed products', 500);
  }
}

async function handleAddRecentlyViewed(request: NextRequest) {
  try {
    const body = await request.json();
    const { productId } = body;

    if (!productId) {
      return createErrorResponse('Product ID is required', 400);
    }

    // Get session for customer ID
    const session = await getServerSession(authOptions);
    const customerId = session?.user?.id;

    // Get or create session ID from cookies if no customer ID
    let sessionId = !customerId ? request.cookies.get('session-id')?.value : undefined;

    if (!customerId && !sessionId) {
      // Generate a new session ID
      sessionId = `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    }

    // Add to recently viewed
    await RecentlyViewedService.trackView(productId, customerId, sessionId);

    const response = createSuccessResponse({
      success: true,
      message: 'Product added to recently viewed',
      meta: {
        productId,
        customerId,
        sessionId,
        timestamp: new Date().toISOString()
      }
    });

    // Set session ID cookie if it was generated
    if (!customerId && sessionId && !request.cookies.get('session-id')?.value) {
      response.cookies.set('session-id', sessionId, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 60 * 60 * 24 * 30 // 30 days
      });
    }

    return response;
  } catch (error) {
    console.error('Error adding recently viewed product:', error);
    return createErrorResponse('Failed to add recently viewed product', 500);
  }
}

export const GET = createApiHandler(handleGetRecentlyViewed, {
  rateLimit: 'api',
  sanitizeInput: true,
});

export const POST = createApiHandler(handleAddRecentlyViewed, {
  rateLimit: 'api',
  sanitizeInput: true,
});