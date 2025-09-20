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

    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');
    const status = searchParams.get('status');

    // Get customer or create one if it doesn't exist
    let customer = await CustomerService.getByEmail(session.user.email);
    
    if (!customer) {
      // Create customer record from user session data
      try {
        customer = await CustomerService.create({
          email: session.user.email,
          firstName: session.user.name?.split(' ')[0] || 'Customer',
          lastName: session.user.name?.split(' ').slice(1).join(' ') || '',
        });
      } catch (error) {
        console.error('Error creating customer record:', error);
        return NextResponse.json({ error: 'Failed to create customer record' }, { status: 500 });
      }
    }

    // Build where clause
    const where: any = {
      customerOrder: {
        customerId: customer.id,
      },
    };

    if (status) {
      where.status = status;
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
          statusHistory: {
            orderBy: { createdAt: 'desc' },
            take: 1,
          },
        },
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.order.count({ where }),
    ]);

    return NextResponse.json({
      orders,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error('Error fetching customer orders:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}