import { ProductService } from '@/lib/services/product-service';
import { InventoryService } from '@/lib/services/inventory-service';
import { createAdminHandler, createSuccessResponse, createErrorResponse } from '@/lib/api-middleware';

// POST - Sync product changes to frontend (admin only)
const postHandler = createAdminHandler(async (request) => {
    try {
        const body = await request.json();
        const { productId, action, data } = body;

        if (!productId || !action) {
            return createErrorResponse('Product ID and action are required', 400);
        }

        let result;

        switch (action) {
            case 'update_product':
                // Update product and sync to frontend
                result = await ProductService.update(data);
                break;

            case 'update_inventory':
                // Update inventory and sync to frontend
                if (!data.size || data.quantity === undefined) {
                    return createErrorResponse('Size and quantity are required for inventory updates', 400);
                }
                result = await InventoryService.upsert({
                    productId,
                    size: data.size,
                    quantity: data.quantity,
                });
                break;

            case 'bulk_inventory_update':
                // Bulk update inventory
                if (!Array.isArray(data.updates)) {
                    return createErrorResponse('Updates array is required for bulk inventory updates', 400);
                }
                result = await InventoryService.bulkUpdate(data.updates);
                break;

            case 'activate_product':
                result = await ProductService.activate(productId);
                break;

            case 'deactivate_product':
                result = await ProductService.deactivate(productId);
                break;

            case 'toggle_featured':
                result = await ProductService.toggleFeatured(productId);
                break;

            default:
                return createErrorResponse('Invalid action', 400);
        }

        // Get updated product with inventory for frontend sync
        const updatedProduct = await ProductService.getById(productId, true);

        return createSuccessResponse({
            success: true,
            action,
            product: updatedProduct,
            result,
            message: `Product ${action} completed successfully`,
            timestamp: new Date().toISOString(),
        });
    } catch (error) {
        console.error('Error syncing product changes:', error);
        return createErrorResponse('Failed to sync product changes', 500);
    }
});

// GET - Get real-time product status (admin only)
const getHandler = createAdminHandler(async (request) => {
    try {
        const { searchParams } = new URL(request.url);
        const productId = searchParams.get('productId');

        if (!productId) {
            return createErrorResponse('Product ID is required', 400);
        }

        // Get current product state with inventory
        const product = await ProductService.getById(productId, true);

        if (!product) {
            return createErrorResponse('Product not found', 404);
        }

        return createSuccessResponse({
            success: true,
            product,
            timestamp: new Date().toISOString(),
        });
    } catch (error) {
        console.error('Error fetching product status:', error);
        return createErrorResponse('Failed to fetch product status', 500);
    }
});

export { postHandler as POST, getHandler as GET };