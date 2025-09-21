import { NextRequest, NextResponse } from 'next/server';
import { createAdminHandler, createSuccessResponse, createErrorResponse } from '@/lib/api-middleware';
import { prisma } from '@/lib/database';

// GET - Fetch all orders for admin
const getHandler = createAdminHandler(async (request: NextRequest) => {
  try {
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '50');
    const status = searchParams.get('status');
    const paymentStatus = searchParams.get('paymentStatus');

    // Build where clause
    const where: any = {};
    if (status) {
      where.status = status;
    }
    if (paymentStatus) {
      where.paymentStatus = paymentStatus;
    }

    // Get orders with pagination
    const [orders, total] = await Promise.all([
      prisma.order.findMany({
        where,
        include: {
          items: {
            include: {
              product: {
                select: {
                  id: true,
                  name: true,
                  images: true,
                },
              },
            },
          },
          customerOrder: {
            include: {
              customer: {
                select: {
                  id: true,
                  firstName: true,
                  lastName: true,
                  email: true,
                },
              },
            },
          },
        },
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.order.count({ where }),
    ]);

    // Transform orders for admin view
    const transformedOrders = orders.map(order => ({
      id: order.id,
      orderNumber: order.orderNumber,
      customerEmail: order.customerEmail,
      customerName: order.customerName,
      totalAmount: order.totalAmount,
      status: order.status,
      paymentStatus: order.paymentStatus,
      createdAt: order.createdAt,
      itemCount: order.items.reduce((sum, item) => sum + item.quantity, 0),
      items: order.items.map(item => ({
        id: item.id,
        productName: item.product.name,
        productImage: Array.isArray(item.product.images) && item.product.images.length > 0 ? (item.product.images as string[])[0] : null,
        quantity: item.quantity,
        size: item.size,
        color: item.color,
        unitPrice: item.unitPrice,
        totalPrice: item.totalPrice,
      })),
      customer: order.customerOrder?.customer ? {
        id: order.customerOrder.customer.id,
        name: `${order.customerOrder.customer.firstName} ${order.customerOrder.customer.lastName}`,
        email: order.customerOrder.customer.email,
      } : null,
      shippingAddress: order.shippingAddress,
      notes: order.notes,
      trackingNumber: order.trackingNumber,
      shippedAt: order.shippedAt,
      deliveredAt: order.deliveredAt,
    }));

    return createSuccessResponse({
      success: true,
      orders: transformedOrders,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error('Error fetching orders for admin:', error);
    return createErrorResponse('Failed to fetch orders', 500);
  }
});

// PUT - Update order status (admin only)
const putHandler = createAdminHandler(async (request: NextRequest) => {
  try {
    const { orderId, status, paymentStatus, trackingNumber, notes } = await request.json();

    if (!orderId) {
      return createErrorResponse('Order ID is required', 400);
    }

    const updateData: any = {};
    if (status) updateData.status = status;
    if (paymentStatus) updateData.paymentStatus = paymentStatus;
    if (trackingNumber) updateData.trackingNumber = trackingNumber;
    if (notes !== undefined) updateData.notes = notes;

    // Add timestamp for status changes
    if (status === 'SHIPPED' && !updateData.shippedAt) {
      updateData.shippedAt = new Date();
    }
    if (status === 'DELIVERED' && !updateData.deliveredAt) {
      updateData.deliveredAt = new Date();
    }

    const updatedOrder = await prisma.order.update({
      where: { id: orderId },
      data: updateData,
      include: {
        items: {
          include: {
            product: true,
          },
        },
      },
    });

    // Create status history entry
    await prisma.orderStatusHistory.create({
      data: {
        orderId: updatedOrder.id,
        status: updatedOrder.status,
        notes: notes || `Status updated to ${updatedOrder.status}`,
        changedBy: 'admin', // In a real app, you'd use the admin's email
      },
    });

    return createSuccessResponse({
      success: true,
      order: updatedOrder,
      message: 'Order updated successfully',
    });
  } catch (error) {
    console.error('Error updating order:', error);
    return createErrorResponse('Failed to update order', 500);
  }
});

export { getHandler as GET, putHandler as PUT };