import { ProductService } from '@/lib/services/product-service';
import { createAdminHandler, createSuccessResponse, createErrorResponse } from '@/lib/api-middleware';

// POST - Deactivate product (admin only)
const postHandler = createAdminHandler(async (request) => {
    try {
        // Extract product ID from URL
        const url = new URL(request.url);
        const pathSegments = url.pathname.split('/');
        const id = pathSegments[pathSegments.length - 2]; // Get ID from path

        if (!id) {
            return createErrorResponse('Product ID is required', 400);
        }

        // Check if product exists
        const existingProduct = await ProductService.getById(id);
        if (!existingProduct) {
            return createErrorResponse('Product not found', 404);
        }

        // Deactivate the product
        const updatedProduct = await ProductService.deactivate(id);

        return createSuccessResponse({
            success: true,
            product: updatedProduct,
            message: 'Product deactivated successfully'
        });
    } catch (error) {
        console.error('Error deactivating product:', error);
        return createErrorResponse('Failed to deactivate product', 500);
    }
});

export { postHandler as POST };