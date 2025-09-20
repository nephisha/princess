import { NextRequest, NextResponse } from 'next/server';
import { ProductService } from '@/lib/services/product-service';
import { createApiHandler, createErrorResponse, createSuccessResponse } from '@/lib/api-middleware';
import { z } from 'zod';

// Validation schema for product ID parameter
const productIdSchema = z.object({
  id: z.string().min(1, 'Product ID is required').max(100),
});

async function handleGetProduct(
  request: NextRequest,
  context: { params: { id: string } }
) {
  const { params } = context;
  try {
    // Validate product ID parameter
    const validation = productIdSchema.safeParse({ id: params.id });
    
    if (!validation.success) {
      return createErrorResponse('Invalid product ID', 400);
    }

    const { id } = validation.data;

    // Get product from database using ProductService
    const product = await ProductService.getById(id, true); // Include inventory
    
    if (!product) {
      return createErrorResponse('Product not found', 404);
    }

    // Check if product is active (not soft deleted)
    if (!product.active) {
      return createErrorResponse('Product not found', 404);
    }

    return createSuccessResponse({
      success: true,
      product,
    });
  } catch (error) {
    console.error('Error fetching product:', error);
    
    // Handle specific database errors
    if (error instanceof Error) {
      if (error.message.includes('Invalid input syntax')) {
        return createErrorResponse('Invalid product ID format', 400);
      }
    }
    
    return createErrorResponse('Failed to fetch product', 500);
  }
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const resolvedParams = await params;
  return handleGetProduct(request, { params: resolvedParams });
}