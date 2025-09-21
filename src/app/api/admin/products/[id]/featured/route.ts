import { ProductService } from '@/lib/services/product-service';
import { createAdminHandler, createSuccessResponse, createErrorResponse } from '@/lib/api-middleware';

// POST - Toggle product featured status (admin only)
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

        // Toggle featured status
        const updatedProduct = await ProductService.toggleFeatured(id);

        return createSuccessResponse({
            success: true,
            product: updatedProduct,
            message: updatedProduct.featured ? 'Product marked as featured' : 'Product removed from featured'
        });
    } catch (error) {
        console.error('Error toggling product featured status:', error);
        return createErrorResponse('Failed to toggle product featured status', 500);
    }
});

export { postHandler as POST };