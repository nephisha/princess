import { PrismaClient, Wishlist, WishlistItem, Product } from '@prisma/client';
import { prisma, withTransaction } from '../database';

export interface CreateWishlistData {
  customerId: string;
  name?: string;
  isDefault?: boolean;
  isPublic?: boolean;
}

export interface AddToWishlistData {
  wishlistId: string;
  productId: string;
  size?: string;
  color?: string;
}

export interface WishlistWithItems extends Wishlist {
  items: (WishlistItem & {
    product: Product;
  })[];
}

export class WishlistService {
  /**
   * Create a new wishlist for a customer
   */
  static async create(data: CreateWishlistData): Promise<Wishlist> {
    return await withTransaction(async (tx) => {
      // If this is set as default, unset other default wishlists
      if (data.isDefault) {
        await tx.wishlist.updateMany({
          where: {
            customerId: data.customerId,
          },
          data: {
            isDefault: false,
          },
        });
      }

      return await tx.wishlist.create({
        data: {
          customerId: data.customerId,
          name: data.name || 'My Wishlist',
          isDefault: data.isDefault || false,
          isPublic: data.isPublic || false,
        },
      });
    });
  }

  /**
   * Get wishlist by ID with items
   */
  static async getById(id: string, includeItems = true): Promise<any> {
    return await prisma.wishlist.findUnique({
      where: { id },
      include: {
        items: includeItems ? {
          include: {
            product: true,
          },
          orderBy: {
            addedAt: 'desc',
          },
        } : false,
      },
    });
  }

  /**
   * Get customer's wishlists
   */
  static async getByCustomer(customerId: string, includeItems = true): Promise<any[]> {
    return await prisma.wishlist.findMany({
      where: { customerId },
      include: {
        items: includeItems ? {
          include: {
            product: true,
          },
          orderBy: {
            addedAt: 'desc',
          },
        } : false,
      },
      orderBy: [
        { isDefault: 'desc' },
        { createdAt: 'desc' },
      ],
    });
  }

  /**
   * Get customer's default wishlist
   */
  static async getDefaultWishlist(customerId: string, includeItems = true): Promise<any> {
    let wishlist = await prisma.wishlist.findFirst({
      where: {
        customerId,
        isDefault: true,
      },
      include: {
        items: includeItems ? {
          include: {
            product: true,
          },
          orderBy: {
            addedAt: 'desc',
          },
        } : false,
      },
    });

    // If no default wishlist exists, create one
    if (!wishlist) {
      const newWishlist = await this.create({
        customerId,
        name: 'My Wishlist',
        isDefault: true,
      });

      wishlist = await this.getById(newWishlist.id, includeItems);
    }

    return wishlist;
  }

  /**
   * Update wishlist
   */
  static async update(id: string, data: Partial<CreateWishlistData>): Promise<Wishlist> {
    return await withTransaction(async (tx) => {
      const wishlist = await tx.wishlist.findUnique({
        where: { id },
      });

      if (!wishlist) {
        throw new Error('Wishlist not found');
      }

      // If this is being set as default, unset other default wishlists
      if (data.isDefault) {
        await tx.wishlist.updateMany({
          where: {
            customerId: wishlist.customerId,
            id: { not: id },
          },
          data: {
            isDefault: false,
          },
        });
      }

      return await tx.wishlist.update({
        where: { id },
        data,
      });
    });
  }

  /**
   * Delete wishlist
   */
  static async delete(id: string): Promise<void> {
    await prisma.wishlist.delete({
      where: { id },
    });
  }

  /**
   * Add item to wishlist
   */
  static async addItem(data: AddToWishlistData): Promise<WishlistItem> {
    return await prisma.wishlistItem.create({
      data: {
        wishlistId: data.wishlistId,
        productId: data.productId,
        size: data.size,
        color: data.color,
      },
    });
  }

  /**
   * Remove item from wishlist
   */
  static async removeItem(wishlistId: string, productId: string, size?: string, color?: string): Promise<void> {
    const where: any = {
      wishlistId,
      productId,
    };

    if (size !== undefined) {
      where.size = size;
    }

    if (color !== undefined) {
      where.color = color;
    }

    await prisma.wishlistItem.deleteMany({
      where,
    });
  }

  /**
   * Check if item exists in wishlist
   */
  static async hasItem(wishlistId: string, productId: string, size?: string, color?: string): Promise<boolean> {
    const where: any = {
      wishlistId,
      productId,
    };

    if (size !== undefined) {
      where.size = size;
    }

    if (color !== undefined) {
      where.color = color;
    }

    const item = await prisma.wishlistItem.findFirst({
      where,
    });

    return !!item;
  }

  /**
   * Add item to customer's default wishlist
   */
  static async addToDefault(customerId: string, productId: string, size?: string, color?: string): Promise<WishlistItem> {
    const wishlist = await this.getDefaultWishlist(customerId, false);
    
    if (!wishlist) {
      throw new Error('Could not create or find default wishlist');
    }

    // Check if item already exists
    const exists = await this.hasItem(wishlist.id, productId, size, color);
    if (exists) {
      throw new Error('Item already exists in wishlist');
    }

    return await this.addItem({
      wishlistId: wishlist.id,
      productId,
      size,
      color,
    });
  }

  /**
   * Remove item from customer's default wishlist
   */
  static async removeFromDefault(customerId: string, productId: string, size?: string, color?: string): Promise<void> {
    const wishlist = await this.getDefaultWishlist(customerId, false);
    
    if (!wishlist) {
      return; // No default wishlist, nothing to remove
    }

    await this.removeItem(wishlist.id, productId, size, color);
  }

  /**
   * Move item between wishlists
   */
  static async moveItem(fromWishlistId: string, toWishlistId: string, productId: string, size?: string, color?: string): Promise<WishlistItem> {
    return await withTransaction(async (tx) => {
      // Remove from source wishlist
      const where: any = {
        wishlistId: fromWishlistId,
        productId,
      };

      if (size !== undefined) {
        where.size = size;
      }

      if (color !== undefined) {
        where.color = color;
      }

      await tx.wishlistItem.deleteMany({
        where,
      });

      // Add to destination wishlist
      return await tx.wishlistItem.create({
        data: {
          wishlistId: toWishlistId,
          productId,
          size,
          color,
        },
      });
    });
  }

  /**
   * Get wishlist item count
   */
  static async getItemCount(wishlistId: string): Promise<number> {
    return await prisma.wishlistItem.count({
      where: { wishlistId },
    });
  }

  /**
   * Clear all items from wishlist
   */
  static async clearItems(wishlistId: string): Promise<void> {
    await prisma.wishlistItem.deleteMany({
      where: { wishlistId },
    });
  }

  /**
   * Get public wishlists (for sharing functionality)
   */
  static async getPublicWishlists(options: {
    page?: number;
    limit?: number;
  } = {}): Promise<{ wishlists: WishlistWithItems[]; total: number }> {
    const { page = 1, limit = 20 } = options;

    const [wishlists, total] = await Promise.all([
      prisma.wishlist.findMany({
        where: { isPublic: true },
        include: {
          items: {
            include: {
              product: true,
            },
            orderBy: {
              addedAt: 'desc',
            },
          },
        },
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.wishlist.count({
        where: { isPublic: true },
      }),
    ]);

    return { wishlists, total };
  }

  /**
   * Search items in customer's wishlists
   */
  static async searchItems(customerId: string, query: string): Promise<WishlistItem[]> {
    return await prisma.wishlistItem.findMany({
      where: {
        wishlist: {
          customerId,
        },
        product: {
          OR: [
            { name: { contains: query, mode: 'insensitive' } },
            { description: { contains: query, mode: 'insensitive' } },
          ],
        },
      },
      include: {
        product: true,
        wishlist: true,
      },
      orderBy: {
        addedAt: 'desc',
      },
    });
  }
}