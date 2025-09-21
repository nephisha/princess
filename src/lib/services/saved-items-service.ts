import { PrismaClient, SavedItem, Product } from '@prisma/client';
import { prisma } from '../database';

export interface SavedItemWithProduct extends SavedItem {
  product: Product;
}

export interface CreateSavedItemData {
  productId: string;
  size?: string;
  color?: string;
  quantity?: number;
  customerId?: string;
  sessionId?: string;
}

export class SavedItemsService {
  /**
   * Save an item for later
   */
  static async saveItem(data: CreateSavedItemData): Promise<SavedItem> {
    if (!data.customerId && !data.sessionId) {
      throw new Error('Either customerId or sessionId must be provided');
    }

    const savedItemData: any = {
      productId: data.productId,
      size: data.size,
      color: data.color,
      quantity: data.quantity || 1,
    };

    if (data.customerId) {
      savedItemData.customerId = data.customerId;
    } else {
      savedItemData.sessionId = data.sessionId;
    }

    // Use upsert to handle duplicates
    if (data.customerId) {
      // First try to find existing item
      const existingItem = await prisma.savedItem.findFirst({
        where: {
          customerId: data.customerId,
          productId: data.productId,
          size: data.size || null,
          color: data.color || null,
        },
      });

      if (existingItem) {
        // Update existing item
        return await prisma.savedItem.update({
          where: { id: existingItem.id },
          data: {
            quantity: data.quantity || 1,
            savedAt: new Date(),
          },
        });
      } else {
        // Create new item
        return await prisma.savedItem.create({
          data: savedItemData,
        });
      }
    } else {
      // First try to find existing item
      const existingItem = await prisma.savedItem.findFirst({
        where: {
          sessionId: data.sessionId!,
          productId: data.productId,
          size: data.size || null,
          color: data.color || null,
        },
      });

      if (existingItem) {
        // Update existing item
        return await prisma.savedItem.update({
          where: { id: existingItem.id },
          data: {
            quantity: data.quantity || 1,
            savedAt: new Date(),
          },
        });
      } else {
        // Create new item
        return await prisma.savedItem.create({
          data: savedItemData,
        });
      }
    }
  }

  /**
   * Get saved items for a customer or session
   */
  static async getSavedItems(
    customerId?: string,
    sessionId?: string
  ): Promise<SavedItemWithProduct[]> {
    if (!customerId && !sessionId) {
      return [];
    }

    const where: any = {};
    if (customerId) {
      where.customerId = customerId;
    } else if (sessionId) {
      where.sessionId = sessionId;
    }

    return await prisma.savedItem.findMany({
      where,
      include: {
        product: {
          include: {
            inventory: true,
          },
        },
      },
      orderBy: {
        savedAt: 'desc',
      },
    });
  }

  /**
   * Update saved item quantity
   */
  static async updateQuantity(
    itemId: string,
    quantity: number
  ): Promise<SavedItem> {
    if (quantity <= 0) {
      throw new Error('Quantity must be greater than 0');
    }

    return await prisma.savedItem.update({
      where: { id: itemId },
      data: { quantity },
    });
  }

  /**
   * Remove a saved item
   */
  static async removeItem(itemId: string): Promise<void> {
    await prisma.savedItem.delete({
      where: { id: itemId },
    });
  }

  /**
   * Remove saved item by product details
   */
  static async removeItemByProduct(
    productId: string,
    customerId?: string,
    sessionId?: string,
    size?: string,
    color?: string
  ): Promise<void> {
    if (!customerId && !sessionId) {
      return;
    }

    const where: any = {
      productId,
      size: size || null,
      color: color || null,
    };

    if (customerId) {
      where.customerId = customerId;
    } else if (sessionId) {
      where.sessionId = sessionId;
    }

    await prisma.savedItem.deleteMany({
      where,
    });
  }

  /**
   * Clear all saved items for a customer or session
   */
  static async clearSavedItems(customerId?: string, sessionId?: string): Promise<void> {
    if (!customerId && !sessionId) {
      return;
    }

    const where: any = {};
    if (customerId) {
      where.customerId = customerId;
    } else if (sessionId) {
      where.sessionId = sessionId;
    }

    await prisma.savedItem.deleteMany({
      where,
    });
  }

  /**
   * Move saved item back to cart (this would integrate with cart service)
   */
  static async moveToCart(itemId: string): Promise<SavedItem> {
    const savedItem = await prisma.savedItem.findUnique({
      where: { id: itemId },
      include: { product: true },
    });

    if (!savedItem) {
      throw new Error('Saved item not found');
    }

    // Here you would integrate with your cart service to add the item to cart
    // For now, we'll just return the item data
    return savedItem;
  }

  /**
   * Get saved items count for a customer or session
   */
  static async getSavedItemsCount(customerId?: string, sessionId?: string): Promise<number> {
    if (!customerId && !sessionId) {
      return 0;
    }

    const where: any = {};
    if (customerId) {
      where.customerId = customerId;
    } else if (sessionId) {
      where.sessionId = sessionId;
    }

    return await prisma.savedItem.count({
      where,
    });
  }

  /**
   * Migrate session saved items to customer account when user logs in
   */
  static async migrateSessionToCustomer(sessionId: string, customerId: string): Promise<void> {
    try {
      // Get session saved items
      const sessionItems = await prisma.savedItem.findMany({
        where: { sessionId },
      });

      // Get existing customer saved items
      const customerItems = await prisma.savedItem.findMany({
        where: { customerId },
        select: { productId: true, size: true, color: true },
      });

      const existingItems = new Set(
        customerItems.map(item => `${item.productId}-${item.size || ''}-${item.color || ''}`)
      );

      // Merge session items that don't already exist for the customer
      for (const item of sessionItems) {
        const itemKey = `${item.productId}-${item.size || ''}-${item.color || ''}`;
        if (!existingItems.has(itemKey)) {
          await prisma.savedItem.create({
            data: {
              customerId,
              productId: item.productId,
              size: item.size,
              color: item.color,
              quantity: item.quantity,
              savedAt: item.savedAt,
            },
          });
        }
      }

      // Clean up session items
      await prisma.savedItem.deleteMany({
        where: { sessionId },
      });
    } catch (error) {
      // Error migrating saved items from session to customer
    }
  }

  /**
   * Check if product is already saved
   */
  static async isProductSaved(
    productId: string,
    customerId?: string,
    sessionId?: string,
    size?: string,
    color?: string
  ): Promise<boolean> {
    if (!customerId && !sessionId) {
      return false;
    }

    const where: any = {
      productId,
      size: size || null,
      color: color || null,
    };

    if (customerId) {
      where.customerId = customerId;
    } else if (sessionId) {
      where.sessionId = sessionId;
    }

    const item = await prisma.savedItem.findFirst({
      where,
    });

    return !!item;
  }
}