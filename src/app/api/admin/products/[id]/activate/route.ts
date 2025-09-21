import { ProductService } from '@/lib/services/product-service';
import { createAdminHandler, createSuccessResponse, createErrorResponse } from '@/lib/api-middleware';

// POST - Activate product (admin only)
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

        // Activate the product
        const updatedProduct = await ProductService.activate(id);

        return createSuccessResponse({
            success: true,
            product: updatedProduct,
            message: 'Product activated successfully'
        });
    } catch (error) {
        console.error('Error activating product:', error);
        return createErrorResponse('Failed to activate product', 500);
    }
});

export { postHandler as POST };