import { ProductService } from '@/lib/services/product-service';
import { createAdminHandler, createSuccessResponse, createErrorResponse } from '@/lib/api-middleware';

// POST - Set product as draft (admin only)
const postHandler = createAdminHandler(async (request) => {
    try {
        // Extract product ID from URL
        const url = new URL(request.url);
        const pathSegments = url.pathname.split('/');
        const id = pathSegments[pathSegments.length - 2]; // Get ID from path
        const body = await request.json();
        const { draft = true } = body;

        if (!id) {
            return createErrorResponse('Product ID is required', 400);
        }

        // Check if product exists
        const existingProduct = await ProductService.getById(id);
        if (!existingProduct) {
            return createErrorResponse('Product not found', 404);
        }

        // Set draft status
        const updatedProduct = await ProductService.setDraft(id, draft);

        return createSuccessResponse({
            success: true,
            product: updatedProduct,
            message: draft ? 'Product set as draft' : 'Product removed from draft'
        });
    } catch (error) {
        console.error('Error updating product draft status:', error);
        return createErrorResponse('Failed to update product draft status', 500);
    }
});

export { postHandler as POST };