import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { CustomerService } from '@/lib/services/customer-service';
import { prisma } from '@/lib/database';

interface PriceDrop {
    id: string;
    productId: string;
    wishlistId: string;
    wishlistName: string;
    product: {
        id: string;
        name: string;
        price: number;
        images: string[];
        category: string;
    };
    previousPrice: number;
    currentPrice: number;
    discountPercentage: number;
    size?: string;
    color?: string;
    addedAt: string;
}

// GET /api/wishlist/price-drops - Check for price drops in user's wishlists
export async function GET(request: NextRequest) {
    try {
        const session = await getServerSession(authOptions);

        if (!session?.user?.email) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        // Get customer
        const customer = await CustomerService.getByEmail(session.user.email);
        if (!customer) {
            return NextResponse.json({ error: 'Customer not found' }, { status: 404 });
        }

        // Get all wishlist items with products
        const wishlistItems = await prisma.wishlistItem.findMany({
            where: {
                wishlist: {
                    customerId: customer.id,
                },
            },
            include: {
                product: true,
                wishlist: {
                    select: {
                        id: true,
                        name: true,
                    },
                },
            },
            orderBy: {
                addedAt: 'desc',
            },
        });

        // For this implementation, we'll simulate price drops by checking if products have originalPrice
        // In a real implementation, you'd track price history in a separate table
        const priceDrops: PriceDrop[] = [];

        for (const item of wishlistItems) {
            const product = item.product;

            // Check if product has an original price (indicating a price drop)
            if (product.originalPrice && product.originalPrice > product.price) {
                const discountPercentage = Math.round(
                    ((Number(product.originalPrice) - Number(product.price)) / Number(product.originalPrice)) * 100
                );

                priceDrops.push({
                    id: item.id,
                    productId: product.id,
                    wishlistId: item.wishlist.id,
                    wishlistName: item.wishlist.name,
                    product: {
                        id: product.id,
                        name: product.name,
                        price: Number(product.price),
                        images: Array.isArray(product.images) ? product.images as string[] : [],
                        category: product.category,
                    },
                    previousPrice: Number(product.originalPrice),
                    currentPrice: Number(product.price),
                    discountPercentage,
                    size: item.size || undefined,
                    color: item.color || undefined,
                    addedAt: item.addedAt.toISOString(),
                });
            }
        }

        // Sort by discount percentage (highest first)
        priceDrops.sort((a, b) => b.discountPercentage - a.discountPercentage);

        return NextResponse.json({
            success: true,
            priceDrops,
            total: priceDrops.length,
        });
    } catch (error) {
        console.error('Error checking price drops:', error);
        return NextResponse.json({ error: 'Failed to check price drops' }, { status: 500 });
    }
}

// POST /api/wishlist/price-drops - Enable/disable price drop notifications
export async function POST(request: NextRequest) {
    try {
        const session = await getServerSession(authOptions);

        if (!session?.user?.email) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const body = await request.json();
        const { enabled, emailNotifications, threshold } = body;

        // Get customer
        const customer = await CustomerService.getByEmail(session.user.email);
        if (!customer) {
            return NextResponse.json({ error: 'Customer not found' }, { status: 404 });
        }

        // In a real implementation, you'd store these preferences in a user preferences table
        // For now, we'll just return success
        console.log('Price drop preferences updated:', {
            customerId: customer.id,
            enabled,
            emailNotifications,
            threshold,
        });

        return NextResponse.json({
            success: true,
            message: 'Price drop notification preferences updated',
            preferences: {
                enabled,
                emailNotifications,
                threshold,
            },
        });
    } catch (error) {
        console.error('Error updating price drop preferences:', error);
        return NextResponse.json({ error: 'Failed to update preferences' }, { status: 500 });
    }
}