import { NextRequest } from 'next/server';
import { InventoryService } from '@/lib/services/inventory-service';
import { ProductService } from '@/lib/services/product-service';
import { createAdminHandler, createSuccessResponse, createErrorResponse } from '@/lib/api-middleware';

// GET - Get all inventory with product details (admin only)
const getHandler = createAdminHandler(async (request: NextRequest) => {
    try {
        const { searchParams } = new URL(request.url);
        const productId = searchParams.get('productId');

        if (productId) {
            // Get inventory for specific product
            const inventory = await InventoryService.getByProduct(productId);
            return createSuccessResponse({
                success: true,
                inventory,
            });
        }

        // Get all products with inventory
        const { products } = await ProductService.getAll({
            includeInventory: true,
            limit: 1000
        });

        return createSuccessResponse({
            success: true,
            products: products.map(product => ({
                id: product.id,
                name: product.name,
                category: product.category,
                sizes: product.sizes,
                inventory: product.inventory || [],
            })),
        });
    } catch (error) {
        console.error('Error fetching inventory:', error);
        return createErrorResponse('Failed to fetch inventory', 500);
    }
});

// PUT - Bulk update inventory (admin only)
const putHandler = createAdminHandler(async (request: NextRequest) => {
    try {
        const { updates } = await request.json();

        if (!Array.isArray(updates)) {
            return createErrorResponse('Updates must be an array', 400);
        }

        // Validate each update
        for (const update of updates) {
            if (!update.productId || !update.size || typeof update.quantity !== 'number') {
                return createErrorResponse('Each update must have productId, size, and quantity', 400);
            }
            if (update.quantity < 0) {
                return createErrorResponse('Quantity cannot be negative', 400);
            }
        }

        const result = await InventoryService.bulkUpdate(updates);

        if (!result.success) {
            return createErrorResponse(`Bulk update failed: ${result.errors?.join(', ')}`, 400);
        }

        return createSuccessResponse({
            success: true,
            message: `Successfully updated ${updates.length} inventory records`,
            updatedCount: updates.length
        });
    } catch (error) {
        console.error('Error bulk updating inventory:', error);
        return createErrorResponse('Failed to update inventory', 500);
    }
});

// POST - Initialize inventory for existing products (admin only)
const postHandler = createAdminHandler(async (request: NextRequest) => {
    try {
        const { productId, initializeAll = false } = await request.json();

        if (!initializeAll && !productId) {
            return createErrorResponse('Either productId or initializeAll=true is required', 400);
        }

        let productsToInitialize = [];

        if (initializeAll) {
            const { products } = await ProductService.getAll({
                includeInventory: true,
                limit: 1000
            });
            productsToInitialize = products;
        } else {
            const product = await ProductService.getById(productId, true);
            if (!product) {
                return createErrorResponse('Product not found', 404);
            }
            productsToInitialize = [product];
        }

        let initializedCount = 0;
        const errors: string[] = [];

        for (const product of productsToInitialize) {
            try {
                const sizes = Array.isArray(product.sizes) ? product.sizes as string[] : [];
                const existingInventory = product.inventory || [];
                const existingSizes = new Set(existingInventory.map(inv => inv.size));

                // Create inventory records for sizes that don't exist
                const sizesToCreate = sizes.filter(size => !existingSizes.has(size));

                if (sizesToCreate.length > 0) {
                    for (const size of sizesToCreate) {
                        await InventoryService.upsert({
                            productId: product.id,
                            size,
                            quantity: 0,
                        });
                    }
                    initializedCount += sizesToCreate.length;
                }
            } catch (error) {
                errors.push(`Failed to initialize inventory for product ${product.name}: ${error instanceof Error ? error.message : 'Unknown error'}`);
            }
        }

        return createSuccessResponse({
            success: true,
            message: `Initialized ${initializedCount} inventory records`,
            initializedCount,
            errors: errors.length > 0 ? errors : undefined
        });
    } catch (error) {
        console.error('Error initializing inventory:', error);
        return createErrorResponse('Failed to initialize inventory', 500);
    }
});

export { getHandler as GET, putHandler as PUT, postHandler as POST };