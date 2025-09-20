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
  orderFiltersSchema,
  validateAndSanitize, 
  formatValidationErrors 
} from '@/lib/validation';
import { z } from 'zod';

// GET - Fetch all orders for admin with enhanced filtering
const getHandler = createAdminHandler(async (request: AuthenticatedRequest) => {
  try {
    const { searchParams } = new URL(request.url);
    
    // Parse query parameters with admin-specific options
    const queryParams = {
      status: searchParams.get('status') || undefined,
      paymentStatus: searchParams.get('paymentStatus') || undefined,
      customerEmail: searchParams.get('customerEmail') || undefined,
      orderNumber: searchParams.get('orderNumber') || undefined,
      dateFrom: searchParams.get('dateFrom') || undefined,
      dateTo: searchParams.get('dateTo') || undefined,
      page: searchParams.get('page') || '1',
      limit: searchParams.get('limit') || '50', // Higher default limit for admin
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

    // Get order statistics for admin dashboard
    const stats = await OrderService.getOrderStats(filters.dateFrom, filters.dateTo);

    return createSuccessResponse({
      success: true,
      orders: result.orders,
      pagination: {
        page: result.page,
        limit: result.limit,
        total: result.total,
        totalPages: result.totalPages,
      },
      statistics: {
        totalOrders: stats.totalOrders,
        totalRevenue: stats.totalRevenue,
        averageOrderValue: stats.averageOrderValue,
        statusBreakdown: stats.statusBreakdown,
        paymentStatusBreakdown: stats.paymentStatusBreakdown,
      },
    });
  } catch (error) {
    console.error('Error fetching orders for admin:', error);
    return createErrorResponse('Failed to fetch orders', 500);
  }
});

export { getHandler as GET };