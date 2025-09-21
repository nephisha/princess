import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { CustomerService } from '@/lib/services/customer-service';
import { prisma } from '@/lib/database';

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Get customer or create one if it doesn't exist
    let customer = await CustomerService.getByEmail(session.user.email);

    if (!customer) {
      // Create customer record from user session data
      try {
        const newCustomer = await CustomerService.create({
          email: session.user.email,
          firstName: session.user.name?.split(' ')[0] || 'Customer',
          lastName: session.user.name?.split(' ').slice(1).join(' ') || '',
        });
        // Get the customer with addresses
        customer = await CustomerService.getByEmail(newCustomer.email, true);
      } catch (error) {
        console.error('Error creating customer record:', error);
        return NextResponse.json({ error: 'Failed to create customer record' }, { status: 500 });
      }
    }

    if (!customer) {
      return NextResponse.json({ error: 'Failed to get or create customer record' }, { status: 500 });
    }

    // Get order statistics
    const [orders, orderStats] = await Promise.all([
      // Get recent orders
      prisma.order.findMany({
        where: {
          customerOrder: {
            customerId: customer.id,
          },
        },
        include: {
          items: {
            select: { id: true },
          },
        },
        orderBy: { createdAt: 'desc' },
        take: 5,
      }),
      // Get aggregated stats
      prisma.order.aggregate({
        where: {
          customerOrder: {
            customerId: customer.id,
          },
        },
        _count: { id: true },
        _sum: { totalAmount: true },
      }),
    ]);

    // Get status-specific counts
    const [pendingCount, deliveredCount] = await Promise.all([
      prisma.order.count({
        where: {
          customerOrder: {
            customerId: customer.id,
          },
          status: {
            in: ['PENDING', 'CONFIRMED', 'PROCESSING'],
          },
        },
      }),
      prisma.order.count({
        where: {
          customerOrder: {
            customerId: customer.id,
          },
          status: 'DELIVERED',
        },
      }),
    ]);

    const stats = {
      totalOrders: orderStats._count.id || 0,
      totalSpent: Number(orderStats._sum.totalAmount) || 0,
      pendingOrders: pendingCount,
      deliveredOrders: deliveredCount,
      recentOrders: orders.map(order => ({
        id: order.id,
        orderNumber: order.orderNumber,
        totalAmount: Number(order.totalAmount),
        status: order.status,
        createdAt: order.createdAt.toISOString(),
        itemCount: order.items.length,
      })),
    };

    return NextResponse.json(stats);
  } catch (error) {
    console.error('Error fetching customer order stats:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}