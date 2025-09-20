import { NextRequest } from 'next/server';
import { OrderService } from '@/lib/services/order-service';
import { 
  createAdminHandler, 
  createSuccessResponse, 
  createValidationErrorResponse, 
  createErrorResponse,
  AuthenticatedRequest 
} from '@/lib/api-middleware';
import { 
  updateOrderApiSchema,
  updateOrderStatusApiSchema,
  validateAndSanitize, 
  formatValidationErrors 
} from '@/lib/validation';

// GET - Fetch single order by ID (admin only)
export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = await params;
  const { id } = resolvedParams;

  const handler = createAdminHandler(async (request: AuthenticatedRequest) => {
    try {
      if (!id) {
        return createErrorResponse('Order ID is required', 400);
      }

      // Get order with full details
      const order = await OrderService.getOrderById(id);
      
      if (!order) {
        return createErrorResponse('Order not found', 404);
      }

      return createSuccessResponse({
        success: true,
        order: {
          id: order.id,
          orderNumber: order.orderNumber,
          customerEmail: order.customerEmail,
          customerName: order.customerName,
          customerPhone: order.customerPhone,
          shippingAddress: order.shippingAddress,
          billingAddress: order.billingAddress,
          subtotalAmount: Number(order.subtotalAmount),
          taxAmount: Number(order.taxAmount),
          shippingAmount: Number(order.shippingAmount),
          totalAmount: Number(order.totalAmount),
          status: order.status,
          paymentStatus: order.paymentStatus,
          paymentIntentId: order.paymentIntentId,
          notes: order.notes,
          trackingNumber: order.trackingNumber,
          shippedAt: order.shippedAt,
          deliveredAt: order.deliveredAt,
          cancelledAt: order.cancelledAt,
          cancellationReason: order.cancellationReason,
          items: order.items.map(item => ({
            id: item.id,
            productId: item.productId,
            product: {
              id: item.product.id,
              name: item.product.name,
              description: item.product.description,
              price: Number(item.product.price),
              category: item.product.category,
              images: item.product.images,
              sizes: item.product.sizes,
              colors: item.product.colors,
              featured: item.product.featured,
              active: item.product.active,
            },
            quantity: item.quantity,
            size: item.size,
            color: item.color,
            unitPrice: Number(item.unitPrice),
            totalPrice: Number(item.totalPrice),
          })),
          statusHistory: order.statusHistory.map(history => ({
            id: history.id,
            status: history.status,
            notes: history.notes,
            changedBy: history.changedBy,
            createdAt: history.createdAt,
          })),
          createdAt: order.createdAt,
          updatedAt: order.updatedAt,
        },
      });
    } catch (error) {
      console.error('Error fetching order for admin:', error);
      return createErrorResponse('Failed to fetch order', 500);
    }
  });

  return handler(request);
}

// PUT - Update order details (admin only)
export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = await params;
  const { id } = resolvedParams;

  const handler = createAdminHandler(async (request: AuthenticatedRequest) => {
    try {
      if (!id) {
        return createErrorResponse('Order ID is required', 400);
      }

      const body = await request.json();
      
      // Validate and sanitize order data
      const validation = validateAndSanitize(updateOrderApiSchema, body);
      if (!validation.success) {
        return createValidationErrorResponse(formatValidationErrors(validation.errors));
      }
      
      const updateData = validation.data;
      
      // Check if order exists
      const existingOrder = await OrderService.getOrderById(id);
      if (!existingOrder) {
        return createErrorResponse('Order not found', 404);
      }

      // Update the order
      const updatedOrder = await OrderService.updateOrder(id, updateData);
      
      return createSuccessResponse({ 
        success: true, 
        order: {
          id: updatedOrder.id,
          orderNumber: updatedOrder.orderNumber,
          customerEmail: updatedOrder.customerEmail,
          customerName: updatedOrder.customerName,
          customerPhone: updatedOrder.customerPhone,
          shippingAddress: updatedOrder.shippingAddress,
          billingAddress: updatedOrder.billingAddress,
          subtotalAmount: Number(updatedOrder.subtotalAmount),
          taxAmount: Number(updatedOrder.taxAmount),
          shippingAmount: Number(updatedOrder.shippingAmount),
          totalAmount: Number(updatedOrder.totalAmount),
          status: updatedOrder.status,
          paymentStatus: updatedOrder.paymentStatus,
          notes: updatedOrder.notes,
          trackingNumber: updatedOrder.trackingNumber,
          items: updatedOrder.items.map(item => ({
            id: item.id,
            productId: item.productId,
            product: {
              id: item.product.id,
              name: item.product.name,
              price: Number(item.product.price),
              images: item.product.images,
            },
            quantity: item.quantity,
            size: item.size,
            color: item.color,
            unitPrice: Number(item.unitPrice),
            totalPrice: Number(item.totalPrice),
          })),
          statusHistory: updatedOrder.statusHistory.map(history => ({
            id: history.id,
            status: history.status,
            notes: history.notes,
            changedBy: history.changedBy,
            createdAt: history.createdAt,
          })),
          createdAt: updatedOrder.createdAt,
          updatedAt: updatedOrder.updatedAt,
        },
        message: 'Order updated successfully' 
      });
    } catch (error) {
      console.error('Error updating order:', error);
      return createErrorResponse('Failed to update order', 500);
    }
  });

  return handler(request);
}

// PATCH - Update order status (admin only)
export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = await params;
  const { id } = resolvedParams;

  const handler = createAdminHandler(async (request: AuthenticatedRequest) => {
    try {
      if (!id) {
        return createErrorResponse('Order ID is required', 400);
      }

      const body = await request.json();
      
      // Validate and sanitize status update data
      const validation = validateAndSanitize(updateOrderStatusApiSchema, body);
      if (!validation.success) {
        return createValidationErrorResponse(formatValidationErrors(validation.errors));
      }
      
      const statusData = validation.data;
      
      // Check if order exists
      const existingOrder = await OrderService.getOrderById(id);
      if (!existingOrder) {
        return createErrorResponse('Order not found', 404);
      }

      // Update the order status with admin user info
      const updatedOrder = await OrderService.updateOrderStatus(id, {
        status: statusData.status,
        notes: statusData.notes,
        changedBy: statusData.changedBy || request.user?.email || 'admin',
      });
      
      return createSuccessResponse({ 
        success: true, 
        order: {
          id: updatedOrder.id,
          orderNumber: updatedOrder.orderNumber,
          status: updatedOrder.status,
          paymentStatus: updatedOrder.paymentStatus,
          shippedAt: updatedOrder.shippedAt,
          deliveredAt: updatedOrder.deliveredAt,
          cancelledAt: updatedOrder.cancelledAt,
          cancellationReason: updatedOrder.cancellationReason,
          statusHistory: updatedOrder.statusHistory.map(history => ({
            id: history.id,
            status: history.status,
            notes: history.notes,
            changedBy: history.changedBy,
            createdAt: history.createdAt,
          })),
          updatedAt: updatedOrder.updatedAt,
        },
        message: 'Order status updated successfully' 
      });
    } catch (error) {
      console.error('Error updating order status:', error);
      
      // Handle specific error types
      if (error instanceof Error) {
        if (error.message.includes('not found')) {
          return createErrorResponse(error.message, 404);
        }
        if (error.message.includes('already paid')) {
          return createErrorResponse(error.message, 409); // Conflict
        }
      }
      
      return createErrorResponse('Failed to update order status', 500);
    }
  });

  return handler(request);
}

// DELETE - Cancel order (admin only)
export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = await params;
  const { id } = resolvedParams;

  const handler = createAdminHandler(async (request: AuthenticatedRequest) => {
    try {
      if (!id) {
        return createErrorResponse('Order ID is required', 400);
      }

      // Check if order exists
      const existingOrder = await OrderService.getOrderById(id);
      if (!existingOrder) {
        return createErrorResponse('Order not found', 404);
      }

      // Parse cancellation reason from request body if provided
      let cancellationReason = 'Order cancelled by admin';
      try {
        const body = await request.json();
        if (body.reason) {
          cancellationReason = body.reason;
        }
      } catch {
        // No body provided, use default reason
      }

      // Cancel the order
      const cancelledOrder = await OrderService.cancelOrder(
        id, 
        cancellationReason,
        request.user?.email || 'admin'
      );
      
      return createSuccessResponse({ 
        success: true, 
        order: {
          id: cancelledOrder.id,
          orderNumber: cancelledOrder.orderNumber,
          status: cancelledOrder.status,
          cancelledAt: cancelledOrder.cancelledAt,
          cancellationReason: cancelledOrder.cancellationReason,
          updatedAt: cancelledOrder.updatedAt,
        },
        message: 'Order cancelled successfully' 
      });
    } catch (error) {
      console.error('Error cancelling order:', error);
      return createErrorResponse('Failed to cancel order', 500);
    }
  });

  return handler(request);
}