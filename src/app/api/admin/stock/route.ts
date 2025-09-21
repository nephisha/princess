import { InventoryService } from '@/lib/services/inventory-service';
import { createAdminHandler, createSuccessResponse, createErrorResponse, AuthenticatedRequest } from '@/lib/api-middleware';
import { prisma } from '@/lib/database';

// PUT - Update inventory quantity (admin only)
const putHandler = createAdminHandler(async (request: AuthenticatedRequest) => {
  try {
    const { productId, size, quantity, notes } = await request.json();

    // Validation
    if (!productId || typeof productId !== 'string') {
      return createErrorResponse('Invalid or missing productId', 400);
    }

    if (!size || typeof size !== 'string') {
      return createErrorResponse('Invalid or missing size', 400);
    }

    if (quantity === undefined || quantity === null) {
      return createErrorResponse('Quantity is required', 400);
    }

    if (typeof quantity !== 'number' || !Number.isInteger(quantity) || quantity < 0) {
      return createErrorResponse('Quantity must be a non-negative integer', 400);
    }

    if (quantity > 10000) {
      return createErrorResponse('Quantity cannot exceed 10,000 units', 400);
    }

    // Verify product exists
    const product = await prisma.product.findUnique({
      where: { id: productId },
      select: { id: true, name: true, sizes: true }
    });

    if (!product) {
      return createErrorResponse('Product not found', 404);
    }

    // Verify size is valid for this product
    const productSizes = Array.isArray(product.sizes) ? product.sizes : [];
    if (!productSizes.includes(size)) {
      return createErrorResponse(`Size ${size} is not available for this product`, 400);
    }

    // Update inventory with audit logging - this ensures only the specific size is updated
    const inventory = await InventoryService.updateQuantityWithAudit(
      productId,
      size,
      quantity,
      {
        changeType: 'manual',
        adminUserId: request.user?.id,
        adminEmail: request.user?.email,
        notes: notes || `Manual inventory update for ${product.name} size ${size} by ${request.user?.email}`,
      }
    );

    return createSuccessResponse({
      success: true,
      inventory,
      productName: product.name,
      message: `Stock updated successfully for ${product.name} size ${size}: ${quantity} units`
    });
  } catch (error) {
    console.error('Error updating stock:', error);

    if (error instanceof Error) {
      // More specific error handling
      if (error.message.includes('Product with ID') && error.message.includes('not found')) {
        return createErrorResponse('Product not found', 404);
      }
      if (error.message.includes('Size') && error.message.includes('is not available')) {
        return createErrorResponse(error.message, 400);
      }
      if (error.message.includes('not found')) {
        return createErrorResponse('Inventory record not found for this product and size', 404);
      }

      // Return the actual error message for better debugging
      return createErrorResponse(`Failed to update stock: ${error.message}`, 500);
    }

    return createErrorResponse('Failed to update stock: Unknown error occurred', 500);
  }
});

// GET - Get inventory for a product (admin only)
const getHandler = createAdminHandler(async (request: AuthenticatedRequest) => {
  try {
    const { searchParams } = new URL(request.url);
    const productId = searchParams.get('productId');

    if (!productId) {
      return createErrorResponse('Product ID is required', 400);
    }

    const inventory = await InventoryService.getByProduct(productId);

    return createSuccessResponse({
      success: true,
      inventory,
    });
  } catch (error) {
    console.error('Error fetching inventory:', error);
    return createErrorResponse('Failed to fetch inventory', 500);
  }
});

export { putHandler as PUT, getHandler as GET };