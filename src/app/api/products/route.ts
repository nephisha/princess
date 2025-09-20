import { NextRequest, NextResponse } from 'next/server';
import { ProductService } from '@/lib/services/product-service';
import { createApiHandler, createErrorResponse, createSuccessResponse } from '@/lib/api-middleware';
import { productSearchSchema, validateAndSanitize, formatValidationErrors } from '@/lib/validation';

async function handleGetProducts(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    
    // Extract and validate query parameters
    const queryParams = {
      category: searchParams.get('category') || undefined,
      featured: searchParams.get('featured') === 'true' ? true : undefined,
      inStock: searchParams.get('inStock') === 'true' ? true : undefined,
      includeInventory: searchParams.get('includeInventory') === 'true' ? true : undefined,
      search: searchParams.get('search') || undefined,
      page: searchParams.get('page') ? parseInt(searchParams.get('page')!) : 1,
      limit: searchParams.get('limit') ? parseInt(searchParams.get('limit')!) : 20,
    };

    // Validate query parameters
    const validation = validateAndSanitize(productSearchSchema.partial(), {
      q: queryParams.search,
      category: queryParams.category,
      featured: queryParams.featured,
      page: queryParams.page,
      limit: queryParams.limit,
    });

    if (!validation.success) {
      return createErrorResponse(
        'Invalid query parameters',
        400
      );
    }

    const validatedParams = validation.data;

    // Get products from database using ProductService
    const { products, total } = await ProductService.getAll({
      category: validatedParams.category,
      featured: validatedParams.featured,
      search: validatedParams.q,
      page: validatedParams.page,
      limit: validatedParams.limit,
      includeInventory: queryParams.includeInventory === true || queryParams.inStock === true, // Include inventory if requested or filtering by stock
    });

    // Filter by stock availability if requested
    let filteredProducts = products;
    if (queryParams.inStock === true) {
      filteredProducts = products.filter(product => {
        if (!product.inventory || product.inventory.length === 0) {
          return false;
        }
        const totalStock = product.inventory.reduce((sum, inv) => sum + inv.quantity, 0);
        return totalStock > 0;
      });
    }

    const page = validatedParams.page || 1;
    const limit = validatedParams.limit || 20;
    
    return createSuccessResponse({
      success: true,
      products: filteredProducts,
      count: filteredProducts.length,
      total,
      page,
      limit,
      hasMore: (page * limit) < total,
    });
  } catch (error) {
    console.error('Error fetching products:', error);
    return createErrorResponse('Failed to fetch products', 500);
  }
}

export const GET = createApiHandler(handleGetProducts, {
  rateLimit: 'api',
  sanitizeInput: true,
});