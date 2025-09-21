import { NextRequest, NextResponse } from 'next/server';
import { ProductService } from '@/lib/services/product-service';
import { createApiHandler, createErrorResponse, createSuccessResponse } from '@/lib/api-middleware';
import { productSearchSchema, validateAndSanitize, formatValidationErrors } from '@/lib/validation';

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
  availableSizes: string[];
} {
  if (!inventory || inventory.length === 0) {
    return {
      status: 'out_of_stock',
      totalQuantity: 0,
      availableSizes: []
    };
  }

  const totalQuantity = inventory.reduce((sum, inv) => sum + inv.quantity, 0);
  const availableSizes = inventory.filter(inv => inv.quantity > 0).map(inv => inv.size);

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
    totalQuantity,
    availableSizes
  };
}

// Enhanced product formatter for API response
function formatProductForAPI(product: any) {
  const inventoryStatus = getInventoryStatus(product.inventory);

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
    seo: {
      title: `${product.name} - Kids Dress Store`,
      description: product.description || `Beautiful ${product.name} for kids. Shop now at Kids Dress Store.`,
      keywords: [product.name, product.category, 'kids dress', 'children clothing'].join(', ')
    },
    createdAt: product.createdAt,
    updatedAt: product.updatedAt
  };
}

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

    // Always include inventory for enhanced API response
    const { products, total } = await ProductService.getAll({
      category: validatedParams.category,
      featured: validatedParams.featured,
      search: validatedParams.q,
      page: validatedParams.page,
      limit: validatedParams.limit,
      active: true, // Only show active products to customers
      includeInventory: true, // Always include inventory for enhanced response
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

    // Format products for enhanced API response
    const formattedProducts = filteredProducts.map(formatProductForAPI);

    const page = validatedParams.page || 1;
    const limit = validatedParams.limit || 20;

    return createSuccessResponse({
      success: true,
      products: formattedProducts,
      count: formattedProducts.length,
      total,
      page,
      limit,
      hasMore: (page * limit) < total,
      currency: 'INR',
      meta: {
        timestamp: new Date().toISOString(),
        version: '1.0'
      }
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