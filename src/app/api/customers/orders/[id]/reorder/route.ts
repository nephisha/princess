import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { OrderService } from '@/lib/services/order-service';
import { InventoryService } from '@/lib/services/inventory-service';

export async function POST(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const session = await getServerSession(authOptions);

        if (!session?.user?.email) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const resolvedParams = await params;
        const { id } = resolvedParams;

        // Get the original order
        const order = await OrderService.getOrderById(id);

        if (!order) {
            return NextResponse.json({ error: 'Order not found' }, { status: 404 });
        }

        // Verify the order belongs to the current user
        if (order.customerEmail !== session.user.email) {
            return NextResponse.json({ error: 'Access denied - this order doesn\'t belong to you' }, { status: 403 });
        }

        // Check availability of all items
        const availabilityChecks = await Promise.all(
            order.items.map(async (item) => {
                if (item.size) {
                    const availability = await InventoryService.checkAvailability(
                        item.productId,
                        item.size,
                        item.quantity
                    );
                    return {
                        productId: item.productId,
                        productName: item.product.name,
                        size: item.size,
                        requestedQuantity: item.quantity,
                        available: availability.available,
                        availableQuantity: availability.availableQuantity,
                    };
                }
                return {
                    productId: item.productId,
                    productName: item.product.name,
                    size: item.size,
                    requestedQuantity: item.quantity,
                    available: true,
                    availableQuantity: item.quantity,
                };
            })
        );

        // Separate available and unavailable items
        const availableItems = availabilityChecks.filter(item => item.available);
        const unavailableItems = availabilityChecks.filter(item => !item.available);

        // Prepare cart items for available products
        const cartItems = order.items
            .filter(item => {
                const check = availabilityChecks.find(c =>
                    c.productId === item.productId && c.size === item.size
                );
                return check?.available;
            })
            .map(item => ({
                productId: item.productId,
                quantity: item.quantity,
                size: item.size,
                color: item.color,
                unitPrice: Number(item.product.price), // Use current price
            }));

        return NextResponse.json({
            success: true,
            cartItems,
            availableItems: availableItems.length,
            unavailableItems: unavailableItems.length,
            unavailableProducts: unavailableItems.map(item => ({
                name: item.productName,
                size: item.size,
                requestedQuantity: item.requestedQuantity,
                availableQuantity: item.availableQuantity,
            })),
            message: unavailableItems.length > 0
                ? `${availableItems.length} items available for reorder. ${unavailableItems.length} items are out of stock.`
                : `All ${availableItems.length} items are available for reorder.`
        });

    } catch (error) {
        console.error('Error processing reorder:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}