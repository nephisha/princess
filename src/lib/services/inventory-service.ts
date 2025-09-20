import { PrismaClient, Inventory } from '@prisma/client';
import { prisma, withTransaction } from '../database';

export interface CreateInventoryData {
  productId: string;
  size: string;
  quantity: number;
}

export interface UpdateInventoryData {
  productId: string;
  size: string;
  quantity?: number;
  reservedQuantity?: number;
}

export interface InventoryReservation {
  productId: string;
  size: string;
  quantity: number;
}

export class InventoryService {
  /**
   * Create or update inventory for a product size
   */
  static async upsert(data: CreateInventoryData): Promise<Inventory> {
    return await prisma.inventory.upsert({
      where: {
        productId_size: {
          productId: data.productId,
          size: data.size,
        },
      },
      update: {
        quantity: data.quantity,
      },
      create: {
        productId: data.productId,
        size: data.size,
        quantity: data.quantity,
        reservedQuantity: 0,
      },
    });
  }

  /**
   * Get inventory for a specific product and size
   */
  static async getByProductAndSize(productId: string, size: string): Promise<Inventory | null> {
    return await prisma.inventory.findUnique({
      where: {
        productId_size: {
          productId,
          size,
        },
      },
    });
  }

  /**
   * Get all inventory for a product
   */
  static async getByProduct(productId: string): Promise<Inventory[]> {
    return await prisma.inventory.findMany({
      where: { productId },
      orderBy: { size: 'asc' },
    });
  }

  /**
   * Update inventory quantity (atomic operation)
   */
  static async updateQuantity(productId: string, size: string, quantity: number): Promise<Inventory> {
    return await prisma.inventory.update({
      where: {
        productId_size: {
          productId,
          size,
        },
      },
      data: {
        quantity,
      },
    });
  }

  /**
   * Reserve inventory (atomic operation)
   * Returns true if reservation was successful, false if insufficient stock
   */
  static async reserve(reservations: InventoryReservation[]): Promise<{ success: boolean; errors?: string[] }> {
    try {
      const result = await withTransaction(async (tx) => {
        const errors: string[] = [];

        // First, check if all items have sufficient stock
        for (const reservation of reservations) {
          const inventory = await tx.inventory.findUnique({
            where: {
              productId_size: {
                productId: reservation.productId,
                size: reservation.size,
              },
            },
          });

          if (!inventory) {
            errors.push(`Inventory not found for product ${reservation.productId}, size ${reservation.size}`);
            continue;
          }

          const availableQuantity = inventory.quantity - inventory.reservedQuantity;
          if (availableQuantity < reservation.quantity) {
            errors.push(`Insufficient stock for product ${reservation.productId}, size ${reservation.size}. Available: ${availableQuantity}, Requested: ${reservation.quantity}`);
          }
        }

        if (errors.length > 0) {
          return { success: false, errors };
        }

        // If all checks pass, reserve the inventory
        for (const reservation of reservations) {
          await tx.inventory.update({
            where: {
              productId_size: {
                productId: reservation.productId,
                size: reservation.size,
              },
            },
            data: {
              reservedQuantity: {
                increment: reservation.quantity,
              },
            },
          });
        }

        return { success: true };
      });

      return result;
    } catch (error) {
      console.error('Error reserving inventory:', error);
      return { 
        success: false, 
        errors: [error instanceof Error ? error.message : 'Unknown error occurred'] 
      };
    }
  }

  /**
   * Release reserved inventory (atomic operation)
   */
  static async releaseReservation(reservations: InventoryReservation[]): Promise<{ success: boolean; errors?: string[] }> {
    try {
      const result = await withTransaction(async (tx) => {
        const errors: string[] = [];

        for (const reservation of reservations) {
          const inventory = await tx.inventory.findUnique({
            where: {
              productId_size: {
                productId: reservation.productId,
                size: reservation.size,
              },
            },
          });

          if (!inventory) {
            errors.push(`Inventory not found for product ${reservation.productId}, size ${reservation.size}`);
            continue;
          }

          if (inventory.reservedQuantity < reservation.quantity) {
            errors.push(`Cannot release more than reserved for product ${reservation.productId}, size ${reservation.size}. Reserved: ${inventory.reservedQuantity}, Requested: ${reservation.quantity}`);
            continue;
          }

          await tx.inventory.update({
            where: {
              productId_size: {
                productId: reservation.productId,
                size: reservation.size,
              },
            },
            data: {
              reservedQuantity: {
                decrement: reservation.quantity,
              },
            },
          });
        }

        return { success: errors.length === 0, errors: errors.length > 0 ? errors : undefined };
      });

      return result;
    } catch (error) {
      console.error('Error releasing inventory reservation:', error);
      return { 
        success: false, 
        errors: [error instanceof Error ? error.message : 'Unknown error occurred'] 
      };
    }
  }

  /**
   * Commit reserved inventory (convert reservation to actual sale)
   */
  static async commitReservation(reservations: InventoryReservation[]): Promise<{ success: boolean; errors?: string[] }> {
    try {
      const result = await withTransaction(async (tx) => {
        const errors: string[] = [];

        for (const reservation of reservations) {
          const inventory = await tx.inventory.findUnique({
            where: {
              productId_size: {
                productId: reservation.productId,
                size: reservation.size,
              },
            },
          });

          if (!inventory) {
            errors.push(`Inventory not found for product ${reservation.productId}, size ${reservation.size}`);
            continue;
          }

          if (inventory.reservedQuantity < reservation.quantity) {
            errors.push(`Cannot commit more than reserved for product ${reservation.productId}, size ${reservation.size}. Reserved: ${inventory.reservedQuantity}, Requested: ${reservation.quantity}`);
            continue;
          }

          await tx.inventory.update({
            where: {
              productId_size: {
                productId: reservation.productId,
                size: reservation.size,
              },
            },
            data: {
              quantity: {
                decrement: reservation.quantity,
              },
              reservedQuantity: {
                decrement: reservation.quantity,
              },
            },
          });
        }

        return { success: errors.length === 0, errors: errors.length > 0 ? errors : undefined };
      });

      return result;
    } catch (error) {
      console.error('Error committing inventory reservation:', error);
      return { 
        success: false, 
        errors: [error instanceof Error ? error.message : 'Unknown error occurred'] 
      };
    }
  }

  /**
   * Get available quantity for a product and size
   */
  static async getAvailableQuantity(productId: string, size: string): Promise<number> {
    const inventory = await this.getByProductAndSize(productId, size);
    if (!inventory) return 0;
    
    return Math.max(0, inventory.quantity - inventory.reservedQuantity);
  }

  /**
   * Check availability for a specific product, size, and quantity
   */
  static async checkAvailability(productId: string, size: string, quantity: number): Promise<{
    available: boolean;
    availableQuantity: number;
  }> {
    const availableQuantity = await this.getAvailableQuantity(productId, size);
    return {
      available: availableQuantity >= quantity,
      availableQuantity,
    };
  }

  /**
   * Check if products are in stock
   */
  static async checkStock(items: { productId: string; size: string; quantity: number }[]): Promise<{
    inStock: boolean;
    stockStatus: Array<{
      productId: string;
      size: string;
      requested: number;
      available: number;
      inStock: boolean;
    }>;
  }> {
    const stockStatus = await Promise.all(
      items.map(async (item) => {
        const available = await this.getAvailableQuantity(item.productId, item.size);
        return {
          productId: item.productId,
          size: item.size,
          requested: item.quantity,
          available,
          inStock: available >= item.quantity,
        };
      })
    );

    const inStock = stockStatus.every(status => status.inStock);

    return { inStock, stockStatus };
  }

  /**
   * Bulk update inventory
   */
  static async bulkUpdate(updates: UpdateInventoryData[]): Promise<{ success: boolean; errors?: string[] }> {
    try {
      const result = await withTransaction(async (tx) => {
        const errors: string[] = [];

        for (const update of updates) {
          try {
            await tx.inventory.update({
              where: {
                productId_size: {
                  productId: update.productId,
                  size: update.size,
                },
              },
              data: {
                ...(update.quantity !== undefined && { quantity: update.quantity }),
                ...(update.reservedQuantity !== undefined && { reservedQuantity: update.reservedQuantity }),
              },
            });
          } catch (error) {
            errors.push(`Failed to update inventory for product ${update.productId}, size ${update.size}: ${error instanceof Error ? error.message : 'Unknown error'}`);
          }
        }

        return { success: errors.length === 0, errors: errors.length > 0 ? errors : undefined };
      });

      return result;
    } catch (error) {
      console.error('Error in bulk inventory update:', error);
      return { 
        success: false, 
        errors: [error instanceof Error ? error.message : 'Unknown error occurred'] 
      };
    }
  }
}