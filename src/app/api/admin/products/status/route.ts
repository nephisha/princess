import { NextResponse } from 'next/server';
import { ProductService } from '@/lib/services/product-service';
import { createAdminHandler, createSuccessResponse, createValidationErrorResponse, createErrorResponse } from '@/lib/api-middleware';
import { z } from 'zod';

// Schema for product status updates
const productStatusSchema = z.object({
    id: z.string().uuid(),
    active: z.boolean().optional(),
    featured: z.boolean().optional(),
    draft: z.boolean().optional(),
});

const bulkStatusUpdateSchema = z.object({
    updates: z.array(productStatusSchema),
});

// PUT - Update product status (admin only)
const putHandler = createAdminHandler(async (request) => {
    try {
        const body = await request.json();

        // Validate single product status update
        const validation = productStatusSchema.safeParse(body);
        if (!validation.success) {
            const { formatValidationErrors } = await import('@/lib/validation');
            return createValidationErrorResponse(formatValidationErrors(validation.error));
        }

        const { id, ...statusData } = validation.data;

        // Check if product exists
        const existingProduct = await ProductService.getById(id);
        if (!existingProduct) {
            return createErrorResponse('Product not found', 404);
        }

        // Update product status
        const updatedProduct = await ProductService.updateStatus({
            id,
            ...statusData,
        });

        return createSuccessResponse({
            success: true,
            product: updatedProduct,
            message: 'Product status updated successfully'
        });
    } catch (error) {
        console.error('Error updating product status:', error);
        return createErrorResponse('Failed to update product status', 500);
    }
});

// POST - Bulk update product status (admin only)
const postHandler = createAdminHandler(async (request) => {
    try {
        const body = await request.json();

        // Validate bulk status update
        const validation = bulkStatusUpdateSchema.safeParse(body);
        if (!validation.success) {
            const { formatValidationErrors } = await import('@/lib/validation');
            return createValidationErrorResponse(formatValidationErrors(validation.error));
        }

        const { updates } = validation.data;

        // Perform bulk update
        const result = await ProductService.bulkUpdateStatus(updates);

        if (!result.success) {
            return NextResponse.json({
                error: 'Some products failed to update',
                errors: result.errors,
            }, { status: 400 });
        }

        return createSuccessResponse({
            success: true,
            message: `Successfully updated ${updates.length} products`,
            updatedCount: updates.length,
        });
    } catch (error) {
        console.error('Error in bulk product status update:', error);
        return createErrorResponse('Failed to update product statuses', 500);
    }
});

export { putHandler as PUT, postHandler as POST };