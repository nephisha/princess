import { PrismaClient, RecentlyViewed, Product } from '@prisma/client';
import { prisma } from '../database';

export interface RecentlyViewedWithProduct extends RecentlyViewed {
  product: Product;
}

export class RecentlyViewedService {
  /**
   * Track a product view for a customer or session
   */
  static async trackView(productId: string, customerId?: string, sessionId?: string): Promise<void> {
    if (!customerId && !sessionId) {
      throw new Error('Either customerId or sessionId must be provided');
    }

    try {
      // Use upsert to handle duplicate views
      if (customerId) {
        await prisma.recentlyViewed.upsert({
          where: {
            customerId_productId: {
              customerId,
              productId,
            },
          },
          update: {
            viewedAt: new Date(),
          },
          create: {
            customerId,
            productId,
            viewedAt: new Date(),
          },
        });
      } else if (sessionId) {
        await prisma.recentlyViewed.upsert({
          where: {
            sessionId_productId: {
              sessionId,
              productId,
            },
          },
          update: {
            viewedAt: new Date(),
          },
          create: {
            sessionId,
            productId,
            viewedAt: new Date(),
          },
        });
      }
    } catch (error) {
      console.error('Error tracking product view:', error);
      // Don't throw error to avoid breaking the main flow
    }
  }

  /**
   * Get recently viewed products for a customer or session
   */
  static async getRecentlyViewed(
    customerId?: string,
    sessionId?: string,
    limit = 10
  ): Promise<RecentlyViewedWithProduct[]> {
    if (!customerId && !sessionId) {
      return [];
    }

    const where: any = {};
    if (customerId) {
      where.customerId = customerId;
    } else if (sessionId) {
      where.sessionId = sessionId;
    }

    return await prisma.recentlyViewed.findMany({
      where,
      include: {
        product: {
          include: {
            inventory: true,
          },
        },
      },
      orderBy: {
        viewedAt: 'desc',
      },
      take: limit,
    });
  }

  /**
   * Clear recently viewed products for a customer or session
   */
  static async clearRecentlyViewed(customerId?: string, sessionId?: string): Promise<void> {
    if (!customerId && !sessionId) {
      return;
    }

    const where: any = {};
    if (customerId) {
      where.customerId = customerId;
    } else if (sessionId) {
      where.sessionId = sessionId;
    }

    await prisma.recentlyViewed.deleteMany({
      where,
    });
  }

  /**
   * Remove a specific product from recently viewed
   */
  static async removeProduct(productId: string, customerId?: string, sessionId?: string): Promise<void> {
    if (!customerId && !sessionId) {
      return;
    }

    const where: any = { productId };
    if (customerId) {
      where.customerId = customerId;
    } else if (sessionId) {
      where.sessionId = sessionId;
    }

    await prisma.recentlyViewed.deleteMany({
      where,
    });
  }

  /**
   * Migrate session data to customer account when user logs in
   */
  static async migrateSessionToCustomer(sessionId: string, customerId: string): Promise<void> {
    try {
      // Get session recently viewed items
      const sessionItems = await prisma.recentlyViewed.findMany({
        where: { sessionId },
      });

      // Get existing customer recently viewed items
      const customerItems = await prisma.recentlyViewed.findMany({
        where: { customerId },
        select: { productId: true },
      });

      const existingProductIds = new Set(customerItems.map(item => item.productId));

      // Merge session items that don't already exist for the customer
      for (const item of sessionItems) {
        if (!existingProductIds.has(item.productId)) {
          await prisma.recentlyViewed.create({
            data: {
              customerId,
              productId: item.productId,
              viewedAt: item.viewedAt,
            },
          });
        }
      }

      // Clean up session items
      await prisma.recentlyViewed.deleteMany({
        where: { sessionId },
      });
    } catch (error) {
      console.error('Error migrating recently viewed from session to customer:', error);
    }
  }

  /**
   * Clean up old recently viewed records (older than 30 days)
   */
  static async cleanupOldRecords(): Promise<number> {
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const result = await prisma.recentlyViewed.deleteMany({
      where: {
        viewedAt: {
          lt: thirtyDaysAgo,
        },
      },
    });

    return result.count;
  }
}