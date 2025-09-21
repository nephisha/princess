import { NextRequest, NextResponse } from 'next/server';
import { ProductService } from '@/lib/services/product-service';
import { withRateLimit } from '@/lib/rate-limit';
import { createErrorResponse, createSuccessResponse } from '@/lib/api-middleware';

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

async function handleGetProduct(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const { id } = params;
    const { searchParams } = new URL(request.url);
    const includeInventory = searchParams.get('includeInventory') === 'true';

    // Get product from database using ProductService
    const product = await ProductService.getById(id, includeInventory);

    if (!product) {
      return createErrorResponse('Product not found', 404);
    }

    // Check if product is active
    if (!product.active) {
      return createErrorResponse('Product not available', 404);
    }

    // Format product for enhanced API response
    const formattedProduct = formatProductForAPI(product);

    return createSuccessResponse({
      success: true,
      product: formattedProduct,
      currency: 'INR',
      meta: {
        timestamp: new Date().toISOString(),
        version: '1.0'
      }
    });
  } catch (error) {
    console.error('Error fetching product:', error);
    return createErrorResponse('Failed to fetch product', 500);
  }
}

export const GET = withRateLimit(async (request: NextRequest) => {
  const url = new URL(request.url);
  const pathParts = url.pathname.split('/');
  const id = pathParts[pathParts.length - 1]; // Get the id from /api/products/[id]
  if (!id) {
    return NextResponse.json({ error: 'Product ID is required' }, { status: 400 });
  }
  return handleGetProduct(request, { params: { id } });
}, "api");