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

export interface InventoryAuditData {
  productId: string;
  size: string;
  previousQuantity: number;
  newQuantity: number;
  changeType: 'manual' | 'sale' | 'return' | 'adjustment';
  adminUserId?: string;
  adminEmail?: string;
  notes?: string;
}

export interface InventoryReservation {
  productId: string;
  size: string;
  quantity: number;
}

export class InventoryService {
  /**
   * Create or update inventory for a product size with audit logging
   */
  static async upsert(data: CreateInventoryData, auditData?: Omit<InventoryAuditData, 'productId' | 'size' | 'previousQuantity' | 'newQuantity'>): Promise<Inventory> {
    return await withTransaction(async (tx) => {
      // Get current inventory to track changes
      const currentInventory = await tx.inventory.findUnique({
        where: {
          productId_size: {
            productId: data.productId,
            size: data.size,
          },
        },
      });

      const previousQuantity = currentInventory?.quantity || 0;

      // Update or create inventory
      const inventory = await tx.inventory.upsert({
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

      // Create audit log if there's a change and audit data is provided
      if (auditData && previousQuantity !== data.quantity) {
        await this.createAuditLog(tx, {
          productId: data.productId,
          size: data.size,
          previousQuantity,
          newQuantity: data.quantity,
          ...auditData,
        }, inventory.id);
      }

      return inventory;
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

  /**
   * Create audit log entry
   */
  private static async createAuditLog(
    tx: any,
    auditData: InventoryAuditData,
    inventoryId: string
  ): Promise<void> {
    const changeAmount = auditData.newQuantity - auditData.previousQuantity;

    await tx.inventoryAuditLog.create({
      data: {
        inventoryId,
        productId: auditData.productId,
        size: auditData.size,
        previousQuantity: auditData.previousQuantity,
        newQuantity: auditData.newQuantity,
        changeAmount,
        changeType: auditData.changeType,
        adminUserId: auditData.adminUserId,
        adminEmail: auditData.adminEmail,
        notes: auditData.notes,
      },
    });
  }

  /**
   * Get audit history for a product
   */
  static async getAuditHistory(productId: string, limit: number = 50): Promise<any[]> {
    return await prisma.inventoryAuditLog.findMany({
      where: { productId },
      include: {
        adminUser: {
          select: {
            email: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
      take: limit,
    });
  }

  /**
   * Get audit history for a specific product and size
   */
  static async getAuditHistoryBySize(productId: string, size: string, limit: number = 20): Promise<any[]> {
    return await prisma.inventoryAuditLog.findMany({
      where: {
        productId,
        size,
      },
      include: {
        adminUser: {
          select: {
            email: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
      take: limit,
    });
  }

  /**
   * Get recent audit logs across all products
   */
  static async getRecentAuditLogs(limit: number = 100): Promise<any[]> {
    return await prisma.inventoryAuditLog.findMany({
      include: {
        product: {
          select: {
            name: true,
          },
        },
        adminUser: {
          select: {
            email: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
      take: limit,
    });
  }

  /**
   * Update inventory quantity with audit logging
   */
  static async updateQuantityWithAudit(
    productId: string,
    size: string,
    quantity: number,
    auditData: Omit<InventoryAuditData, 'productId' | 'size' | 'previousQuantity' | 'newQuantity'>
  ): Promise<Inventory> {
    return await withTransaction(async (tx) => {
      try {
        // Verify the product exists first
        const product = await tx.product.findUnique({
          where: { id: productId },
          select: { id: true, name: true, sizes: true }
        });

        if (!product) {
          throw new Error(`Product with ID ${productId} not found`);
        }

        // Verify the size is valid for this product
        const productSizes = Array.isArray(product.sizes) ? product.sizes : [];
        if (!productSizes.includes(size)) {
          throw new Error(`Size ${size} is not available for product ${product.name}`);
        }

        // Get current inventory (if it exists)
        const currentInventory = await tx.inventory.findUnique({
          where: {
            productId_size: {
              productId,
              size,
            },
          },
        });

        const previousQuantity = currentInventory?.quantity || 0;

        // Upsert inventory (create if doesn't exist, update if it does)
        const updatedInventory = await tx.inventory.upsert({
          where: {
            productId_size: {
              productId,
              size,
            },
          },
          update: {
            quantity,
          },
          create: {
            productId,
            size,
            quantity,
            reservedQuantity: 0,
          },
        });

        // Create audit log if there's a change
        if (previousQuantity !== quantity) {
          await this.createAuditLog(tx, {
            productId,
            size,
            previousQuantity,
            newQuantity: quantity,
            ...auditData,
          }, updatedInventory.id);
        }

        return updatedInventory;
      } catch (error) {
        console.error('Error in updateQuantityWithAudit:', error);
        throw error;
      }
    });
  }

  /**
   * Initialize inventory records for a product (create 0 quantity records for all sizes)
   */
  static async initializeProductInventory(productId: string, sizes: string[]): Promise<Inventory[]> {
    return await withTransaction(async (tx) => {
      const inventoryRecords: Inventory[] = [];

      for (const size of sizes) {
        const inventory = await tx.inventory.upsert({
          where: {
            productId_size: {
              productId,
              size,
            },
          },
          update: {}, // Don't update if it already exists
          create: {
            productId,
            size,
            quantity: 0,
            reservedQuantity: 0,
          },
        });
        inventoryRecords.push(inventory);
      }

      return inventoryRecords;
    });
  }
}