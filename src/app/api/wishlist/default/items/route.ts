import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { CustomerService } from '@/lib/services/customer-service';
import { prisma } from '@/lib/database';

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.email) {
      return NextResponse.json({
        error: 'Please sign in to add items to wishlist',
        requiresAuth: true
      }, { status: 401 });
    }

    const { productId, size, color } = await request.json();

    if (!productId) {
      return NextResponse.json({ error: 'Product ID is required' }, { status: 400 });
    }

    // Verify product exists
    const product = await prisma.product.findUnique({
      where: { id: productId }
    });

    if (!product) {
      return NextResponse.json({ error: 'Product not found' }, { status: 404 });
    }

    // Get or create customer
    let customer = await CustomerService.getByEmail(session.user.email);
    if (!customer) {
      const newCustomer = await CustomerService.create({
        email: session.user.email,
        firstName: session.user.name?.split(' ')[0] || 'Customer',
        lastName: session.user.name?.split(' ').slice(1).join(' ') || '',
      });
      // Cast to the expected type since we don't need addresses here
      customer = { ...newCustomer, addresses: [] };
    }

    // Get or create default wishlist
    let wishlist = await prisma.wishlist.findFirst({
      where: {
        customerId: customer.id,
        isDefault: true,
      },
    });

    if (!wishlist) {
      wishlist = await prisma.wishlist.create({
        data: {
          customerId: customer.id,
          name: 'My Wishlist',
          isDefault: true,
          isPublic: false,
        },
      });
    }

    // Check if item already exists (without size/color for simplicity)
    const existingItem = await prisma.wishlistItem.findFirst({
      where: {
        wishlistId: wishlist.id,
        productId,
      },
    });

    if (existingItem) {
      return NextResponse.json({
        success: true,
        message: 'Item already in wishlist',
        item: existingItem
      });
    }

    // Add item to wishlist
    const wishlistItem = await prisma.wishlistItem.create({
      data: {
        wishlistId: wishlist.id,
        productId,
        size: size || null,
        color: color || null,
      },
      include: {
        product: true,
      },
    });

    return NextResponse.json({
      success: true,
      item: wishlistItem,
      message: 'Item added to wishlist successfully'
    });
  } catch (error) {
    console.error('Error adding to wishlist:', error);
    return NextResponse.json({
      error: 'Failed to add to wishlist',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { productId, size, color } = await request.json();

    if (!productId) {
      return NextResponse.json({ error: 'Product ID is required' }, { status: 400 });
    }

    // Get customer
    const customer = await CustomerService.getByEmail(session.user.email);
    if (!customer) {
      return NextResponse.json({ error: 'Customer not found' }, { status: 404 });
    }

    // Get default wishlist
    const wishlist = await prisma.wishlist.findFirst({
      where: {
        customerId: customer.id,
        isDefault: true,
      },
    });

    if (!wishlist) {
      return NextResponse.json({ error: 'Wishlist not found' }, { status: 404 });
    }

    // Remove item from wishlist
    const whereClause: any = {
      wishlistId: wishlist.id,
      productId,
    };

    // Only add size/color to where clause if they are provided
    if (size !== undefined) {
      whereClause.size = size;
    }
    if (color !== undefined) {
      whereClause.color = color;
    }

    const deletedItem = await prisma.wishlistItem.deleteMany({
      where: whereClause,
    });

    return NextResponse.json({
      success: true,
      deletedCount: deletedItem.count,
    });
  } catch (error) {
    console.error('Error removing from wishlist:', error);
    return NextResponse.json({
      error: 'Failed to remove from wishlist',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}