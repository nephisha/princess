import { 
  PrismaClient, 
  Order, 
  OrderItem, 
  OrderStatus, 
  PaymentStatus,
  OrderStatusHistory,
  Product,
  Inventory
} from '@prisma/client';
import { prisma, withTransaction } from '../database';
import { InventoryService, InventoryReservation } from './inventory-service';

// Order creation interfaces
export interface CreateOrderData {
  customerEmail: string;
  customerName: string;
  customerPhone?: string;
  shippingAddress: ShippingAddress;
  billingAddress?: ShippingAddress;
  items: OrderItemData[];
  notes?: string;
}

export interface OrderItemData {
  productId: string;
  quantity: number;
  size?: string;
  color?: string;
  unitPrice: number;
}

export interface ShippingAddress {
  firstName: string;
  lastName: string;
  company?: string;
  address1: string;
  address2?: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  phone?: string;
}

// Order update interfaces
export interface UpdateOrderData {
  customerName?: string;
  customerPhone?: string;
  shippingAddress?: ShippingAddress;
  billingAddress?: ShippingAddress;
  notes?: string;
  trackingNumber?: string;
}

export interface UpdateOrderStatusData {
  status: OrderStatus;
  notes?: string;
  changedBy?: string;
}

// Order filtering and pagination
export interface OrderFilters {
  status?: OrderStatus;
  paymentStatus?: PaymentStatus;
  customerEmail?: string;
  orderNumber?: string;
  dateFrom?: Date;
  dateTo?: Date;
  page?: number;
  limit?: number;
}

// Extended order types with relations
export interface OrderWithDetails extends Order {
  items: (OrderItem & {
    product: Product;
  })[];
  statusHistory: OrderStatusHistory[];
}

export interface OrderSummary {
  id: string;
  orderNumber: string;
  customerEmail: string;
  customerName: string;
  totalAmount: number;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  createdAt: Date;
  itemCount: number;
}

export class OrderService {
  /**
   * Generate a unique order number
   */
  private static generateOrderNumber(): string {
    const timestamp = Date.now().toString();
    const random = Math.random().toString(36).substring(2, 8).toUpperCase();
    return `ORD-${timestamp.slice(-6)}-${random}`;
  }

  /**
   * Calculate order totals
   */
  private static calculateOrderTotals(items: OrderItemData[]): {
    subtotalAmount: number;
    taxAmount: number;
    shippingAmount: number;
    totalAmount: number;
  } {
    const subtotalAmount = items.reduce((sum, item) => sum + (item.unitPrice * item.quantity), 0);
    
    // Calculate tax (8.5% for now - should be configurable)
    const taxRate = 0.085;
    const taxAmount = subtotalAmount * taxRate;
    
    // Calculate shipping (free over $75, otherwise $9.99)
    const shippingAmount = subtotalAmount >= 75 ? 0 : 9.99;
    
    const totalAmount = subtotalAmount + taxAmount + shippingAmount;
    
    return {
      subtotalAmount: Math.round(subtotalAmount * 100) / 100,
      taxAmount: Math.round(taxAmount * 100) / 100,
      shippingAmount: Math.round(shippingAmount * 100) / 100,
      totalAmount: Math.round(totalAmount * 100) / 100,
    };
  }

  /**
   * Create a new order with inventory reservation
   */
  static async createOrder(data: CreateOrderData, customerId?: string): Promise<{ order: OrderWithDetails; reservationId: string }> {
    return await withTransaction(async (tx) => {
      // Validate that all products exist and get their current prices
      const productIds = data.items.map(item => item.productId);
      const products = await tx.product.findMany({
        where: {
          id: { in: productIds },
          active: true,
        },
        include: {
          inventory: true,
        },
      });

      if (products.length !== productIds.length) {
        const foundIds = products.map((p: any) => p.id);
        const missingIds = productIds.filter(id => !foundIds.includes(id));
        throw new Error(`Products not found: ${missingIds.join(', ')}`);
      }

      // Validate inventory and prepare reservations
      const reservations: InventoryReservation[] = [];
      const validatedItems: OrderItemData[] = [];

      for (const item of data.items) {
        const product = products.find((p: any) => p.id === item.productId)!;
        
        // Check if size is required and valid
        if (item.size) {
          const inventory = product.inventory.find((inv: any) => inv.size === item.size);
          if (!inventory) {
            throw new Error(`Size ${item.size} not available for product ${product.name}`);
          }
          
          const availableQuantity = inventory.quantity - inventory.reservedQuantity;
          if (availableQuantity < item.quantity) {
            throw new Error(`Insufficient stock for ${product.name} (${item.size}). Available: ${availableQuantity}, Requested: ${item.quantity}`);
          }
          
          reservations.push({
            productId: item.productId,
            size: item.size,
            quantity: item.quantity,
          });
        }

        // Use current product price if not provided or validate provided price
        const currentPrice = Number(product.price);
        if (Math.abs(item.unitPrice - currentPrice) > 0.01) {
          console.warn(`Price mismatch for product ${product.name}. Provided: ${item.unitPrice}, Current: ${currentPrice}. Using current price.`);
        }

        validatedItems.push({
          ...item,
          unitPrice: currentPrice,
        });
      }

      // Reserve inventory
      if (reservations.length > 0) {
        const reservationResult = await InventoryService.reserve(reservations);
        if (!reservationResult.success) {
          throw new Error(`Inventory reservation failed: ${reservationResult.errors?.join(', ')}`);
        }
      }

      try {
        // Calculate totals
        const totals = this.calculateOrderTotals(validatedItems);

        // Generate order number
        const orderNumber = this.generateOrderNumber();

        // Create the order
        const order = await tx.order.create({
          data: {
            orderNumber,
            customerEmail: data.customerEmail,
            customerName: data.customerName,
            customerPhone: data.customerPhone,
            shippingAddress: data.shippingAddress,
            billingAddress: data.billingAddress || data.shippingAddress,
            subtotalAmount: totals.subtotalAmount,
            taxAmount: totals.taxAmount,
            shippingAmount: totals.shippingAmount,
            totalAmount: totals.totalAmount,
            status: OrderStatus.PENDING,
            paymentStatus: PaymentStatus.PENDING,
            notes: data.notes,
            items: {
              create: validatedItems.map(item => ({
                productId: item.productId,
                quantity: item.quantity,
                size: item.size,
                color: item.color,
                unitPrice: item.unitPrice,
                totalPrice: item.unitPrice * item.quantity,
              })),
            },
            statusHistory: {
              create: {
                status: OrderStatus.PENDING,
                notes: 'Order created',
                changedBy: 'system',
              },
            },
            // Link to customer if provided
            ...(customerId && {
              customerOrder: {
                create: {
                  customerId: customerId,
                },
              },
            }),
          },
          include: {
            items: {
              include: {
                product: true,
              },
            },
            statusHistory: true,
          },
        });

        return {
          order,
          reservationId: order.id, // Use order ID as reservation identifier
        };
      } catch (error) {
        // If order creation fails, release the reserved inventory
        if (reservations.length > 0) {
          await InventoryService.releaseReservation(reservations);
        }
        throw error;
      }
    });
  }

  /**
   * Get order by ID with full details
   */
  static async getOrderById(id: string): Promise<OrderWithDetails | null> {
    return await prisma.order.findUnique({
      where: { id },
      include: {
        items: {
          include: {
            product: true,
          },
        },
        statusHistory: {
          orderBy: { createdAt: 'desc' },
        },
      },
    });
  }

  /**
   * Get order by order number
   */
  static async getOrderByNumber(orderNumber: string): Promise<OrderWithDetails | null> {
    return await prisma.order.findUnique({
      where: { orderNumber },
      include: {
        items: {
          include: {
            product: true,
          },
        },
        statusHistory: {
          orderBy: { createdAt: 'desc' },
        },
      },
    });
  }

  /**
   * Get orders with filtering and pagination
   */
  static async getOrders(filters: OrderFilters = {}): Promise<{
    orders: OrderSummary[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }> {
    const {
      status,
      paymentStatus,
      customerEmail,
      orderNumber,
      dateFrom,
      dateTo,
      page = 1,
      limit = 20,
    } = filters;

    const where: any = {};

    if (status) where.status = status;
    if (paymentStatus) where.paymentStatus = paymentStatus;
    if (customerEmail) {
      where.customerEmail = { contains: customerEmail, mode: 'insensitive' };
    }
    if (orderNumber) {
      where.orderNumber = { contains: orderNumber, mode: 'insensitive' };
    }
    if (dateFrom || dateTo) {
      where.createdAt = {};
      if (dateFrom) where.createdAt.gte = dateFrom;
      if (dateTo) where.createdAt.lte = dateTo;
    }

    const [orders, total] = await Promise.all([
      prisma.order.findMany({
        where,
        include: {
          items: {
            select: { id: true },
          },
        },
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.order.count({ where }),
    ]);

    const orderSummaries: OrderSummary[] = orders.map(order => ({
      id: order.id,
      orderNumber: order.orderNumber,
      customerEmail: order.customerEmail,
      customerName: order.customerName,
      totalAmount: Number(order.totalAmount),
      status: order.status,
      paymentStatus: order.paymentStatus,
      createdAt: order.createdAt,
      itemCount: order.items.length,
    }));

    const totalPages = Math.ceil(total / limit);

    return {
      orders: orderSummaries,
      total,
      page,
      limit,
      totalPages,
    };
  }

  /**
   * Update order status with history tracking
   */
  static async updateOrderStatus(
    orderId: string,
    statusData: UpdateOrderStatusData
  ): Promise<OrderWithDetails> {
    return await withTransaction(async (tx) => {
      // Get current order
      const currentOrder = await tx.order.findUnique({
        where: { id: orderId },
        include: {
          items: true,
        },
      });

      if (!currentOrder) {
        throw new Error(`Order not found: ${orderId}`);
      }

      // Handle inventory changes based on status transitions
      if (statusData.status === OrderStatus.CANCELLED && currentOrder.status !== OrderStatus.CANCELLED) {
        // Release reserved inventory when cancelling
        const reservations: InventoryReservation[] = currentOrder.items
          .filter((item: any) => item.size)
          .map((item: any) => ({
            productId: item.productId,
            size: item.size!,
            quantity: item.quantity,
          }));

        if (reservations.length > 0) {
          await InventoryService.releaseReservation(reservations);
        }
      }

      // Update order status
      const updatedOrder = await tx.order.update({
        where: { id: orderId },
        data: {
          status: statusData.status,
          ...(statusData.status === OrderStatus.SHIPPED && { shippedAt: new Date() }),
          ...(statusData.status === OrderStatus.DELIVERED && { deliveredAt: new Date() }),
          ...(statusData.status === OrderStatus.CANCELLED && { 
            cancelledAt: new Date(),
            cancellationReason: statusData.notes,
          }),
        },
        include: {
          items: {
            include: {
              product: true,
            },
          },
          statusHistory: {
            orderBy: { createdAt: 'desc' },
          },
        },
      });

      // Add status history entry
      await tx.orderStatusHistory.create({
        data: {
          orderId,
          status: statusData.status,
          notes: statusData.notes,
          changedBy: statusData.changedBy || 'system',
        },
      });

      return updatedOrder;
    });
  }

  /**
   * Update order details (non-status fields)
   */
  static async updateOrder(orderId: string, data: UpdateOrderData): Promise<OrderWithDetails> {
    const updatedOrder = await prisma.order.update({
      where: { id: orderId },
      data: {
        ...(data.customerName && { customerName: data.customerName }),
        ...(data.customerPhone && { customerPhone: data.customerPhone }),
        ...(data.shippingAddress && { shippingAddress: data.shippingAddress as any }),
        ...(data.billingAddress && { billingAddress: data.billingAddress as any }),
        ...(data.notes && { notes: data.notes }),
        ...(data.trackingNumber && { trackingNumber: data.trackingNumber }),
      },
      include: {
        items: {
          include: {
            product: true,
          },
        },
        statusHistory: {
          orderBy: { createdAt: 'desc' },
        },
      },
    });

    return updatedOrder;
  }

  /**
   * Confirm payment and commit inventory reservation
   */
  static async confirmPayment(
    orderId: string,
    paymentIntentId: string
  ): Promise<OrderWithDetails> {
    return await withTransaction(async (tx) => {
      const order = await tx.order.findUnique({
        where: { id: orderId },
        include: {
          items: true,
        },
      });

      if (!order) {
        throw new Error(`Order not found: ${orderId}`);
      }

      if (order.paymentStatus === PaymentStatus.PAID) {
        throw new Error(`Order ${order.orderNumber} is already paid`);
      }

      // Commit inventory reservation (convert to actual sale)
      const reservations: InventoryReservation[] = order.items
        .filter((item: any) => item.size)
        .map((item: any) => ({
          productId: item.productId,
          size: item.size!,
          quantity: item.quantity,
        }));

      if (reservations.length > 0) {
        const commitResult = await InventoryService.commitReservation(reservations);
        if (!commitResult.success) {
          throw new Error(`Failed to commit inventory: ${commitResult.errors?.join(', ')}`);
        }
      }

      // Update order payment status
      const updatedOrder = await tx.order.update({
        where: { id: orderId },
        data: {
          paymentStatus: PaymentStatus.PAID,
          paymentIntentId,
          status: OrderStatus.CONFIRMED,
        },
        include: {
          items: {
            include: {
              product: true,
            },
          },
          statusHistory: {
            orderBy: { createdAt: 'desc' },
          },
        },
      });

      // Add status history
      await tx.orderStatusHistory.create({
        data: {
          orderId,
          status: OrderStatus.CONFIRMED,
          notes: `Payment confirmed. Payment Intent: ${paymentIntentId}`,
          changedBy: 'system',
        },
      });

      return updatedOrder;
    });
  }

  /**
   * Get orders by customer email
   */
  static async getOrdersByCustomer(customerEmail: string): Promise<OrderSummary[]> {
    const orders = await prisma.order.findMany({
      where: { customerEmail },
      include: {
        items: {
          select: { id: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return orders.map(order => ({
      id: order.id,
      orderNumber: order.orderNumber,
      customerEmail: order.customerEmail,
      customerName: order.customerName,
      totalAmount: Number(order.totalAmount),
      status: order.status,
      paymentStatus: order.paymentStatus,
      createdAt: order.createdAt,
      itemCount: order.items.length,
    }));
  }

  /**
   * Get order statistics
   */
  static async getOrderStats(dateFrom?: Date, dateTo?: Date): Promise<{
    totalOrders: number;
    totalRevenue: number;
    averageOrderValue: number;
    statusBreakdown: Record<OrderStatus, number>;
    paymentStatusBreakdown: Record<PaymentStatus, number>;
  }> {
    const where: any = {};
    if (dateFrom || dateTo) {
      where.createdAt = {};
      if (dateFrom) where.createdAt.gte = dateFrom;
      if (dateTo) where.createdAt.lte = dateTo;
    }

    const [orders, statusStats, paymentStats] = await Promise.all([
      prisma.order.findMany({
        where,
        select: {
          totalAmount: true,
          status: true,
          paymentStatus: true,
        },
      }),
      prisma.order.groupBy({
        by: ['status'],
        where,
        _count: { status: true },
      }),
      prisma.order.groupBy({
        by: ['paymentStatus'],
        where,
        _count: { paymentStatus: true },
      }),
    ]);

    const totalOrders = orders.length;
    const totalRevenue = orders.reduce((sum, order) => sum + Number(order.totalAmount), 0);
    const averageOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0;

    // Initialize status breakdowns
    const statusBreakdown: Record<OrderStatus, number> = {
      [OrderStatus.PENDING]: 0,
      [OrderStatus.CONFIRMED]: 0,
      [OrderStatus.PROCESSING]: 0,
      [OrderStatus.SHIPPED]: 0,
      [OrderStatus.DELIVERED]: 0,
      [OrderStatus.CANCELLED]: 0,
      [OrderStatus.REFUNDED]: 0,
    };

    const paymentStatusBreakdown: Record<PaymentStatus, number> = {
      [PaymentStatus.PENDING]: 0,
      [PaymentStatus.PROCESSING]: 0,
      [PaymentStatus.PAID]: 0,
      [PaymentStatus.FAILED]: 0,
      [PaymentStatus.REFUNDED]: 0,
      [PaymentStatus.PARTIALLY_REFUNDED]: 0,
    };

    // Fill in actual counts
    statusStats.forEach(stat => {
      statusBreakdown[stat.status] = stat._count.status;
    });

    paymentStats.forEach(stat => {
      paymentStatusBreakdown[stat.paymentStatus] = stat._count.paymentStatus;
    });

    return {
      totalOrders,
      totalRevenue: Math.round(totalRevenue * 100) / 100,
      averageOrderValue: Math.round(averageOrderValue * 100) / 100,
      statusBreakdown,
      paymentStatusBreakdown,
    };
  }

  /**
   * Cancel order and release inventory
   */
  static async cancelOrder(
    orderId: string,
    reason?: string,
    changedBy?: string
  ): Promise<OrderWithDetails> {
    return await this.updateOrderStatus(orderId, {
      status: OrderStatus.CANCELLED,
      notes: reason || 'Order cancelled',
      changedBy,
    });
  }

  /**
   * Get recent orders (for dashboard)
   */
  static async getRecentOrders(limit = 10): Promise<OrderSummary[]> {
    const orders = await prisma.order.findMany({
      include: {
        items: {
          select: { id: true },
        },
      },
      orderBy: { createdAt: 'desc' },
      take: limit,
    });

    return orders.map(order => ({
      id: order.id,
      orderNumber: order.orderNumber,
      customerEmail: order.customerEmail,
      customerName: order.customerName,
      totalAmount: Number(order.totalAmount),
      status: order.status,
      paymentStatus: order.paymentStatus,
      createdAt: order.createdAt,
      itemCount: order.items.length,
    }));
  }
}