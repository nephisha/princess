import { NextRequest } from 'next/server';
import { OrderService } from '@/lib/services/order-service';
import { 
  createApiHandler, 
  createSuccessResponse, 
  createValidationErrorResponse, 
  createErrorResponse,
  AuthenticatedRequest 
} from '@/lib/api-middleware';
import { 
  createOrderApiSchema, 
  orderFiltersSchema,
  validateAndSanitize, 
  formatValidationErrors 
} from '@/lib/validation';
import { z } from 'zod';

// GET - Fetch orders with filtering and pagination
const getHandler = createApiHandler(async (request: AuthenticatedRequest) => {
  try {
    const { searchParams } = new URL(request.url);
    
    // Parse query parameters
    const queryParams = {
      status: searchParams.get('status') || undefined,
      paymentStatus: searchParams.get('paymentStatus') || undefined,
      customerEmail: searchParams.get('customerEmail') || undefined,
      orderNumber: searchParams.get('orderNumber') || undefined,
      dateFrom: searchParams.get('dateFrom') || undefined,
      dateTo: searchParams.get('dateTo') || undefined,
      page: searchParams.get('page') || '1',
      limit: searchParams.get('limit') || '20',
    };

    // Validate query parameters
    let filters;
    try {
      filters = orderFiltersSchema.parse(queryParams);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return createValidationErrorResponse(formatValidationErrors(error));
      }
      return createErrorResponse('Invalid query parameters', 400);
    }

    // Get orders with filtering and pagination
    const result = await OrderService.getOrders(filters);

    return createSuccessResponse({
      success: true,
      orders: result.orders,
      pagination: {
        page: result.page,
        limit: result.limit,
        total: result.total,
        totalPages: result.totalPages,
      },
    });
  } catch (error) {
    console.error('Error fetching orders:', error);
    return createErrorResponse('Failed to fetch orders', 500);
  }
});

// POST - Create new order
const postHandler = createApiHandler(async (request: AuthenticatedRequest) => {
  try {
    const body = await request.json();
    
    // Validate and sanitize order data
    const validation = validateAndSanitize(createOrderApiSchema, body);
    if (!validation.success) {
      return createValidationErrorResponse(formatValidationErrors(validation.errors));
    }
    
    const orderData = validation.data;
    
    // Get customer ID if user is authenticated
    let customerId: string | undefined;
    if (request.user?.email) {
      try {
        const { CustomerService } = await import('@/lib/services/customer-service');
        const customer = await CustomerService.getByEmail(request.user.email);
        customerId = customer?.id;
      } catch (error) {
        console.warn('Could not link order to customer:', error);
      }
    }
    
    // Create the order
    const { order, reservationId } = await OrderService.createOrder({
      customerEmail: orderData.customerEmail,
      customerName: orderData.customerName,
      customerPhone: orderData.customerPhone,
      shippingAddress: orderData.shippingAddress,
      billingAddress: orderData.billingAddress,
      items: orderData.items,
      notes: orderData.notes,
    }, customerId);
    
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
        notes: order.notes,
        items: order.items.map(item => ({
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
        createdAt: order.createdAt,
        updatedAt: order.updatedAt,
      },
      reservationId,
      message: 'Order created successfully' 
    }, 201);
  } catch (error) {
    console.error('Error creating order:', error);
    
    // Handle specific error types
    if (error instanceof Error) {
      if (error.message.includes('not found') || error.message.includes('not available')) {
        return createErrorResponse(error.message, 400);
      }
      if (error.message.includes('Insufficient stock')) {
        return createErrorResponse(error.message, 409); // Conflict
      }
    }
    
    return createErrorResponse('Failed to create order', 500);
  }
});

export { getHandler as GET, postHandler as POST };