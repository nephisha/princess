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
        createdAt: product.createdAt,
        updatedAt: product.updatedAt
    };
}

async function handleGetRelatedProducts(request: NextRequest, { params }: { params: { id: string } }) {
    try {
        const { id } = params;
        const { searchParams } = new URL(request.url);
        const limit = parseInt(searchParams.get('limit') || '8');

        // Get the current product to determine its category
        const currentProduct = await ProductService.getById(id);

        if (!currentProduct) {
            return createErrorResponse('Product not found', 404);
        }

        // Get related products by category, excluding the current product
        const { products: categoryProducts } = await ProductService.getAll({
            category: currentProduct.category,
            active: true,
            includeInventory: true,
            limit: limit + 5 // Get extra to filter out current product
        });

        // Filter out the current product and limit results
        const relatedProducts = categoryProducts
            .filter(product => product.id !== id)
            .slice(0, limit);

        // If we don't have enough related products from the same category,
        // fill with other featured products
        if (relatedProducts.length < limit) {
            const remainingLimit = limit - relatedProducts.length;
            const featuredProducts = await ProductService.getFeatured(remainingLimit + 5, true);

            // Filter out current product and already included products
            const additionalProducts = featuredProducts
                .filter(product =>
                    product.id !== id &&
                    !relatedProducts.some(rp => rp.id === product.id)
                )
                .slice(0, remainingLimit);

            relatedProducts.push(...additionalProducts);
        }

        // Format products for API response
        const formattedProducts = relatedProducts.map(formatProductForAPI);

        return createSuccessResponse({
            success: true,
            products: formattedProducts,
            total: formattedProducts.length,
            currency: 'INR',
            meta: {
                currentProductId: id,
                currentProductCategory: currentProduct.category,
                timestamp: new Date().toISOString(),
                version: '1.0'
            }
        });
    } catch (error) {
        console.error('Error fetching related products:', error);
        return createErrorResponse('Failed to fetch related products', 500);
    }
}

export const GET = withRateLimit(async (request: NextRequest) => {
    const url = new URL(request.url);
    const pathParts = url.pathname.split('/');
    const id = pathParts[pathParts.length - 2]; // Get the id from /api/products/[id]/related
    if (!id) {
        return NextResponse.json({ error: 'Product ID is required' }, { status: 400 });
    }
    return handleGetRelatedProducts(request, { params: { id } });
}, "api");