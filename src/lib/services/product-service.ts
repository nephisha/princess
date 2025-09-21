import { PrismaClient, Product, Inventory } from '@prisma/client';
import { prisma, withTransaction } from '../database';

export interface CreateProductData {
  name: string;
  description?: string;
  price: number;
  category: string;
  images?: string[];
  sizes?: string[];
  colors?: string[];
  featured?: boolean;
  active?: boolean;
  draft?: boolean;
}

export interface UpdateProductData extends Partial<CreateProductData> {
  id: string;
}

export interface ProductStatusData {
  id: string;
  active?: boolean;
  featured?: boolean;
  draft?: boolean;
}

export interface ProductWithInventory extends Product {
  inventory: Inventory[];
}

export class ProductService {
  /**
   * Create a new product
   */
  static async create(data: CreateProductData): Promise<Product> {
    return await withTransaction(async (tx) => {
      // Create the product
      const product = await tx.product.create({
        data: {
          name: data.name,
          description: data.description,
          price: data.price,
          category: data.category,
          images: data.images || [],
          sizes: data.sizes || [],
          colors: data.colors || [],
          featured: data.featured || false,
          active: data.active !== false, // Default to true unless explicitly false
          draft: data.draft || false,
        },
      });

      // Create inventory records for each size with 0 initial quantity
      if (data.sizes && data.sizes.length > 0) {
        const inventoryRecords = data.sizes.map(size => ({
          productId: product.id,
          size,
          quantity: 0,
          reservedQuantity: 0,
        }));

        await tx.inventory.createMany({
          data: inventoryRecords,
        });
      }

      return product;
    });
  }

  /**
   * Get product by ID with optional inventory
   */
  static async getById(id: string, includeInventory = false): Promise<ProductWithInventory | null> {
    return await prisma.product.findUnique({
      where: { id },
      include: {
        inventory: includeInventory,
      },
    });
  }

  /**
   * Get all products with filtering and pagination
   */
  static async getAll(options: {
    category?: string;
    featured?: boolean;
    active?: boolean;
    draft?: boolean;
    search?: string;
    page?: number;
    limit?: number;
    includeInventory?: boolean;
  } = {}): Promise<{ products: ProductWithInventory[]; total: number }> {
    const {
      category,
      featured,
      active = true,
      draft = false, // Default to non-draft products for customer-facing API
      search,
      page = 1,
      limit = 20,
      includeInventory = false,
    } = options;

    const where: any = { active, draft };

    if (category) {
      where.category = category;
    }

    if (featured !== undefined) {
      where.featured = featured;
    }

    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
      ];
    }

    const [products, total] = await Promise.all([
      prisma.product.findMany({
        where,
        include: {
          inventory: includeInventory,
        },
        orderBy: [
          { featured: 'desc' },
          { createdAt: 'desc' },
        ],
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.product.count({ where }),
    ]);

    return { products, total };
  }

  /**
   * Update product
   */
  static async update(data: UpdateProductData): Promise<Product> {
    const { id, ...updateData } = data;

    return await prisma.product.update({
      where: { id },
      data: updateData,
    });
  }

  /**
   * Delete product (soft delete by setting active to false)
   */
  static async delete(id: string): Promise<Product> {
    return await prisma.product.update({
      where: { id },
      data: { active: false },
    });
  }

  /**
   * Hard delete product (removes from database)
   */
  static async hardDelete(id: string): Promise<void> {
    await withTransaction(async (tx) => {
      // Delete related inventory first
      await tx.inventory.deleteMany({
        where: { productId: id },
      });

      // Delete the product
      await tx.product.delete({
        where: { id },
      });
    });
  }

  /**
   * Get products by category
   */
  static async getByCategory(category: string, includeInventory = false): Promise<ProductWithInventory[]> {
    return await prisma.product.findMany({
      where: {
        category,
        active: true,
      },
      include: {
        inventory: includeInventory,
      },
      orderBy: [
        { featured: 'desc' },
        { name: 'asc' },
      ],
    });
  }

  /**
   * Get featured products
   */
  static async getFeatured(limit = 10, includeInventory = false): Promise<ProductWithInventory[]> {
    return await prisma.product.findMany({
      where: {
        featured: true,
        active: true,
      },
      include: {
        inventory: includeInventory,
      },
      orderBy: { createdAt: 'desc' },
      take: limit,
    });
  }

  /**
   * Search products
   */
  static async search(query: string, limit = 20): Promise<ProductWithInventory[]> {
    return await prisma.product.findMany({
      where: {
        active: true,
        OR: [
          { name: { contains: query, mode: 'insensitive' } },
          { description: { contains: query, mode: 'insensitive' } },
          { category: { contains: query, mode: 'insensitive' } },
        ],
      },
      include: {
        inventory: true,
      },
      orderBy: [
        { featured: 'desc' },
        { name: 'asc' },
      ],
      take: limit,
    });
  }

  /**
   * Get all categories
   */
  static async getCategories(): Promise<string[]> {
    const result = await prisma.product.findMany({
      where: { active: true },
      select: { category: true },
      distinct: ['category'],
      orderBy: { category: 'asc' },
    });

    return result.map(item => item.category);
  }

  /**
   * Update product status (active, featured, draft)
   */
  static async updateStatus(data: ProductStatusData): Promise<Product> {
    const { id, ...statusData } = data;

    return await prisma.product.update({
      where: { id },
      data: statusData,
    });
  }

  /**
   * Activate product (set active to true, draft to false)
   */
  static async activate(id: string): Promise<Product> {
    return await prisma.product.update({
      where: { id },
      data: {
        active: true,
        draft: false,
      },
    });
  }

  /**
   * Deactivate product (set active to false)
   */
  static async deactivate(id: string): Promise<Product> {
    return await prisma.product.update({
      where: { id },
      data: { active: false },
    });
  }

  /**
   * Set product as draft
   */
  static async setDraft(id: string, isDraft: boolean = true): Promise<Product> {
    return await prisma.product.update({
      where: { id },
      data: {
        draft: isDraft,
        // If setting as draft, also deactivate
        ...(isDraft && { active: false }),
      },
    });
  }

  /**
   * Toggle featured status
   */
  static async toggleFeatured(id: string): Promise<Product> {
    const product = await this.getById(id);
    if (!product) {
      throw new Error('Product not found');
    }

    return await prisma.product.update({
      where: { id },
      data: { featured: !product.featured },
    });
  }

  /**
   * Get products by status (for admin)
   */
  static async getByStatus(options: {
    active?: boolean;
    draft?: boolean;
    featured?: boolean;
    page?: number;
    limit?: number;
    includeInventory?: boolean;
  } = {}): Promise<{ products: ProductWithInventory[]; total: number }> {
    const {
      active,
      draft,
      featured,
      page = 1,
      limit = 20,
      includeInventory = false,
    } = options;

    const where: any = {};

    if (active !== undefined) {
      where.active = active;
    }

    if (draft !== undefined) {
      where.draft = draft;
    }

    if (featured !== undefined) {
      where.featured = featured;
    }

    const [products, total] = await Promise.all([
      prisma.product.findMany({
        where,
        include: {
          inventory: includeInventory,
        },
        orderBy: [
          { featured: 'desc' },
          { createdAt: 'desc' },
        ],
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.product.count({ where }),
    ]);

    return { products, total };
  }

  /**
   * Bulk update product status
   */
  static async bulkUpdateStatus(updates: Array<{
    id: string;
    active?: boolean;
    featured?: boolean;
    draft?: boolean;
  }>): Promise<{ success: boolean; errors?: string[] }> {
    try {
      const result = await withTransaction(async (tx) => {
        const errors: string[] = [];

        for (const update of updates) {
          try {
            const { id, ...statusData } = update;
            await tx.product.update({
              where: { id },
              data: statusData,
            });
          } catch (error) {
            errors.push(`Failed to update product ${update.id}: ${error instanceof Error ? error.message : 'Unknown error'}`);
          }
        }

        return { success: errors.length === 0, errors: errors.length > 0 ? errors : undefined };
      });

      return result;
    } catch (error) {
      console.error('Error in bulk status update:', error);
      return {
        success: false,
        errors: [error instanceof Error ? error.message : 'Unknown error occurred']
      };
    }
  }
}