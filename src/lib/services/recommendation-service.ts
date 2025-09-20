import { PrismaClient, Product } from '@prisma/client';
import { prisma } from '../database';
import { ProductService, ProductWithInventory } from './product-service';

export interface RecommendationOptions {
  limit?: number;
  excludeProductIds?: string[];
  customerId?: string;
  sessionId?: string;
}

export class RecommendationService {
  /**
   * Get personalized product recommendations for a customer
   */
  static async getPersonalizedRecommendations(
    customerId: string,
    options: RecommendationOptions = {}
  ): Promise<ProductWithInventory[]> {
    const { limit = 8, excludeProductIds = [] } = options;

    try {
      // Get customer's purchase history
      const purchaseHistory = await this.getCustomerPurchaseHistory(customerId);
      
      // Get customer's recently viewed products
      const recentlyViewed = await this.getCustomerRecentlyViewed(customerId);
      
      // Get customer's wishlist items
      const wishlistItems = await this.getCustomerWishlistItems(customerId);

      // Combine all product interactions
      const interactedProducts = [
        ...purchaseHistory,
        ...recentlyViewed,
        ...wishlistItems,
      ];

      if (interactedProducts.length === 0) {
        // No interaction history, return popular products
        return await this.getPopularProducts({ limit, excludeProductIds });
      }

      // Get categories from interacted products
      const categories = [...new Set(interactedProducts.map(p => p.category))];
      
      // Get recommendations based on categories
      const categoryRecommendations = await this.getRecommendationsByCategories(
        categories,
        { limit: Math.ceil(limit * 0.7), excludeProductIds: [...excludeProductIds, ...interactedProducts.map(p => p.id)] }
      );

      // Fill remaining slots with popular products
      const remainingSlots = limit - categoryRecommendations.length;
      const popularProducts = remainingSlots > 0 
        ? await this.getPopularProducts({ 
            limit: remainingSlots, 
            excludeProductIds: [
              ...excludeProductIds, 
              ...interactedProducts.map(p => p.id),
              ...categoryRecommendations.map(p => p.id)
            ] 
          })
        : [];

      return [...categoryRecommendations, ...popularProducts].slice(0, limit);
    } catch (error) {
      console.error('Error getting personalized recommendations:', error);
      // Fallback to popular products
      return await this.getPopularProducts({ limit, excludeProductIds });
    }
  }

  /**
   * Get recommendations for anonymous users based on session data
   */
  static async getSessionBasedRecommendations(
    sessionId: string,
    options: RecommendationOptions = {}
  ): Promise<ProductWithInventory[]> {
    const { limit = 8, excludeProductIds = [] } = options;

    try {
      // Get session's recently viewed products
      const recentlyViewed = await prisma.recentlyViewed.findMany({
        where: { sessionId },
        include: { product: true },
        orderBy: { viewedAt: 'desc' },
        take: 10,
      });

      if (recentlyViewed.length === 0) {
        // No session history, return popular products
        return await this.getPopularProducts({ limit, excludeProductIds });
      }

      const viewedProducts = recentlyViewed.map(rv => rv.product);
      const categories = [...new Set(viewedProducts.map(p => p.category))];

      // Get recommendations based on viewed categories
      const recommendations = await this.getRecommendationsByCategories(
        categories,
        { 
          limit, 
          excludeProductIds: [...excludeProductIds, ...viewedProducts.map(p => p.id)] 
        }
      );

      // Fill with popular products if needed
      if (recommendations.length < limit) {
        const remainingSlots = limit - recommendations.length;
        const popularProducts = await this.getPopularProducts({
          limit: remainingSlots,
          excludeProductIds: [
            ...excludeProductIds,
            ...viewedProducts.map(p => p.id),
            ...recommendations.map(p => p.id)
          ]
        });
        recommendations.push(...popularProducts);
      }

      return recommendations.slice(0, limit);
    } catch (error) {
      console.error('Error getting session-based recommendations:', error);
      return await this.getPopularProducts({ limit, excludeProductIds });
    }
  }

  /**
   * Get "customers who bought this also bought" recommendations
   */
  static async getRelatedProducts(
    productId: string,
    options: RecommendationOptions = {}
  ): Promise<ProductWithInventory[]> {
    const { limit = 6, excludeProductIds = [] } = options;

    try {
      // Find orders that contain this product
      const ordersWithProduct = await prisma.order.findMany({
        where: {
          items: {
            some: { productId },
          },
          status: {
            in: ['DELIVERED', 'SHIPPED', 'PROCESSING'],
          },
        },
        include: {
          items: {
            include: { product: true },
          },
        },
        take: 100, // Limit to recent orders for performance
      });

      // Count frequency of other products in these orders
      const productFrequency = new Map<string, { product: Product; count: number }>();

      ordersWithProduct.forEach(order => {
        order.items.forEach(item => {
          if (item.productId !== productId && !excludeProductIds.includes(item.productId)) {
            const existing = productFrequency.get(item.productId);
            if (existing) {
              existing.count++;
            } else {
              productFrequency.set(item.productId, {
                product: item.product,
                count: 1,
              });
            }
          }
        });
      });

      // Sort by frequency and get top products
      const sortedProducts = Array.from(productFrequency.values())
        .sort((a, b) => b.count - a.count)
        .slice(0, limit)
        .map(item => item.product);

      // Get full product data with inventory
      const productIds = sortedProducts.map(p => p.id);
      const relatedProducts = await prisma.product.findMany({
        where: {
          id: { in: productIds },
          active: true,
        },
        include: { inventory: true },
      });

      // Maintain the sorted order
      const orderedProducts = productIds
        .map(id => relatedProducts.find(p => p.id === id))
        .filter(Boolean) as ProductWithInventory[];

      // Fill remaining slots with products from same category if needed
      if (orderedProducts.length < limit) {
        const baseProduct = await prisma.product.findUnique({
          where: { id: productId },
        });

        if (baseProduct) {
          const categoryProducts = await this.getRecommendationsByCategories(
            [baseProduct.category],
            {
              limit: limit - orderedProducts.length,
              excludeProductIds: [...excludeProductIds, productId, ...orderedProducts.map(p => p.id)],
            }
          );
          orderedProducts.push(...categoryProducts);
        }
      }

      return orderedProducts.slice(0, limit);
    } catch (error) {
      console.error('Error getting related products:', error);
      return [];
    }
  }

  /**
   * Get trending products based on recent activity
   */
  static async getTrendingProducts(options: RecommendationOptions = {}): Promise<ProductWithInventory[]> {
    const { limit = 8, excludeProductIds = [] } = options;

    try {
      // Get products with most views in the last 7 days
      const sevenDaysAgo = new Date();
      sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

      const trendingProducts = await prisma.product.findMany({
        where: {
          active: true,
          id: { notIn: excludeProductIds },
          recentlyViewed: {
            some: {
              viewedAt: { gte: sevenDaysAgo },
            },
          },
        },
        include: {
          inventory: true,
          _count: {
            select: {
              recentlyViewed: {
                where: {
                  viewedAt: { gte: sevenDaysAgo },
                },
              },
            },
          },
        },
        orderBy: {
          recentlyViewed: {
            _count: 'desc',
          },
        },
        take: limit,
      });

      return trendingProducts;
    } catch (error) {
      console.error('Error getting trending products:', error);
      return await this.getPopularProducts({ limit, excludeProductIds });
    }
  }

  /**
   * Get popular products (fallback recommendation)
   */
  private static async getPopularProducts(options: RecommendationOptions = {}): Promise<ProductWithInventory[]> {
    const { limit = 8, excludeProductIds = [] } = options;

    return await prisma.product.findMany({
      where: {
        active: true,
        id: { notIn: excludeProductIds },
      },
      include: { inventory: true },
      orderBy: [
        { featured: 'desc' },
        { createdAt: 'desc' },
      ],
      take: limit,
    });
  }

  /**
   * Get recommendations based on categories
   */
  private static async getRecommendationsByCategories(
    categories: string[],
    options: RecommendationOptions = {}
  ): Promise<ProductWithInventory[]> {
    const { limit = 8, excludeProductIds = [] } = options;

    return await prisma.product.findMany({
      where: {
        active: true,
        category: { in: categories },
        id: { notIn: excludeProductIds },
      },
      include: { inventory: true },
      orderBy: [
        { featured: 'desc' },
        { createdAt: 'desc' },
      ],
      take: limit,
    });
  }

  /**
   * Get customer's purchase history
   */
  private static async getCustomerPurchaseHistory(customerId: string): Promise<Product[]> {
    const orders = await prisma.order.findMany({
      where: {
        customerOrder: { customerId },
        status: { in: ['DELIVERED', 'SHIPPED'] },
      },
      include: {
        items: {
          include: { product: true },
        },
      },
      orderBy: { createdAt: 'desc' },
      take: 10, // Recent orders only
    });

    const products: Product[] = [];
    const seenProductIds = new Set<string>();

    orders.forEach(order => {
      order.items.forEach(item => {
        if (!seenProductIds.has(item.productId)) {
          products.push(item.product);
          seenProductIds.add(item.productId);
        }
      });
    });

    return products;
  }

  /**
   * Get customer's recently viewed products
   */
  private static async getCustomerRecentlyViewed(customerId: string): Promise<Product[]> {
    const recentlyViewed = await prisma.recentlyViewed.findMany({
      where: { customerId },
      include: { product: true },
      orderBy: { viewedAt: 'desc' },
      take: 10,
    });

    return recentlyViewed.map(rv => rv.product);
  }

  /**
   * Get customer's wishlist items
   */
  private static async getCustomerWishlistItems(customerId: string): Promise<Product[]> {
    const wishlistItems = await prisma.wishlistItem.findMany({
      where: {
        wishlist: { customerId },
      },
      include: { product: true },
      orderBy: { addedAt: 'desc' },
      take: 10,
    });

    return wishlistItems.map(wi => wi.product);
  }

  /**
   * Get recommendations for product detail page
   */
  static async getProductPageRecommendations(
    productId: string,
    customerId?: string,
    sessionId?: string
  ): Promise<{
    relatedProducts: ProductWithInventory[];
    personalizedRecommendations: ProductWithInventory[];
  }> {
    const [relatedProducts, personalizedRecommendations] = await Promise.all([
      this.getRelatedProducts(productId, { limit: 4, excludeProductIds: [productId] }),
      customerId 
        ? this.getPersonalizedRecommendations(customerId, { limit: 4, excludeProductIds: [productId] })
        : sessionId
        ? this.getSessionBasedRecommendations(sessionId, { limit: 4, excludeProductIds: [productId] })
        : this.getPopularProducts({ limit: 4, excludeProductIds: [productId] }),
    ]);

    return {
      relatedProducts,
      personalizedRecommendations,
    };
  }
}