import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { CustomerService } from '@/lib/services/customer-service';
import { prisma } from '@/lib/database';

export async function POST(request: NextRequest) {
  try {
    console.log('Order creation request received');
    const session = await getServerSession(authOptions);
    const body = await request.json();

    console.log('Order request body:', JSON.stringify(body, null, 2));

    const {
      items,
      customerInfo,
      shippingAddress,
      paymentMethod,
      subtotal,
      tax,
      shipping,
      total,
      specialInstructions,
      giftWrap,
      giftMessage
    } = body;

    // Validate required fields
    if (!items || !customerInfo || !shippingAddress || !total) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    // Generate order number
    const orderNumber = `LPB-${Date.now().toString().slice(-6)}`;

    // Get or create customer
    let customer = null;
    if (session?.user?.email) {
      customer = await CustomerService.getByEmail(session.user.email);
      if (!customer) {
        customer = await CustomerService.create({
          email: session.user.email,
          firstName: customerInfo.parentName.split(' ')[0] || 'Customer',
          lastName: customerInfo.parentName.split(' ').slice(1).join(' ') || '',
          phone: customerInfo.parentPhone,
        });
      }
    }

    // Use OrderService to create order with inventory management
    const { OrderService } = await import('@/lib/services/order-service');

    // Validate that all required fields are present
    if (!customerInfo.parentName || !customerInfo.parentEmail) {
      return NextResponse.json({ error: 'Parent name and email are required' }, { status: 400 });
    }

    if (!shippingAddress.address || !shippingAddress.city || !shippingAddress.state || !shippingAddress.zipCode) {
      return NextResponse.json({ error: 'Complete shipping address is required' }, { status: 400 });
    }

    // Validate items
    if (!Array.isArray(items) || items.length === 0) {
      return NextResponse.json({ error: 'At least one item is required' }, { status: 400 });
    }

    for (const item of items) {
      if (!item.id || !item.price || !item.quantity) {
        return NextResponse.json({ error: 'Invalid item data' }, { status: 400 });
      }
    }

    const orderData = {
      customerEmail: customerInfo.parentEmail,
      customerName: customerInfo.parentName,
      customerPhone: customerInfo.parentPhone || undefined,
      shippingAddress: {
        firstName: customerInfo.parentName.split(' ')[0] || 'Customer',
        lastName: customerInfo.parentName.split(' ').slice(1).join(' ') || '',
        address1: shippingAddress.address,
        city: shippingAddress.city,
        state: shippingAddress.state,
        postalCode: shippingAddress.zipCode,
        country: shippingAddress.country || 'US',
        phone: customerInfo.parentPhone || undefined,
      },
      items: items.map((item: any) => ({
        productId: item.id,
        quantity: parseInt(item.quantity) || 1,
        size: item.size || undefined,
        color: item.color || undefined,
        unitPrice: parseFloat(item.price) || 0,
      })),
      notes: specialInstructions || undefined,
    };

    console.log('Creating order with data:', JSON.stringify(orderData, null, 2));

    // Create order with inventory management
    const { order } = await OrderService.createOrder(orderData, customer?.id);

    console.log('Order created successfully:', order.id);

    // Confirm payment immediately (since this is a demo)
    const confirmedOrder = await OrderService.confirmPayment(order.id, `demo_payment_${Date.now()}`);

    console.log('Payment confirmed for order:', confirmedOrder.orderNumber);

    return NextResponse.json({
      success: true,
      order: {
        id: confirmedOrder.id,
        orderNumber: confirmedOrder.orderNumber,
        total: confirmedOrder.totalAmount,
        status: confirmedOrder.status,
        items: confirmedOrder.items
      }
    });
  } catch (error) {
    console.error('Error creating order:', error);
    console.error('Error stack:', error instanceof Error ? error.stack : 'No stack trace');

    return NextResponse.json({
      error: 'Failed to process order. Please try again.',
      details: error instanceof Error ? error.message : 'Unknown error occurred',
      debug: process.env.NODE_ENV === 'development' ? {
        message: error instanceof Error ? error.message : 'Unknown error',
        stack: error instanceof Error ? error.stack : undefined
      } : undefined
    }, { status: 500 });
  }
}