import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { OrderService } from '@/lib/services/order-service';
import { CustomerService } from '@/lib/services/customer-service';

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
    try {
        const resolvedParams = await params;
        const { id } = resolvedParams;

        const session = await getServerSession(authOptions);

        if (!session?.user?.email) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        if (!id) {
            return NextResponse.json({ error: 'Order ID is required' }, { status: 400 });
        }

        // Get the order with full details
        const order = await OrderService.getOrderById(id);

        if (!order) {
            return NextResponse.json({ error: 'Order not found' }, { status: 404 });
        }

        // Check if this order belongs to the authenticated user
        if (order.customerEmail !== session.user.email) {
            return NextResponse.json({ error: 'Access denied' }, { status: 403 });
        }

        return NextResponse.json({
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
        console.error('Error fetching customer order:', error);
        return NextResponse.json({ error: 'Failed to fetch order' }, { status: 500 });
    }
}