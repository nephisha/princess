import { NextRequest } from 'next/server';
import { GET as getOrders, POST as createOrder } from '../route';
import { GET as getOrder, PUT as updateOrder, PATCH as updateOrderStatus } from '../[id]/route';
import { OrderService } from '@/lib/services/order-service';
import { createMockRequest, createMockSession } from '@/lib/test-utils';

// Mock the OrderService
jest.mock('@/lib/services/order-service');
const mockOrderService = OrderService as jest.Mocked<typeof OrderService>;

// Mock next-auth
jest.mock('next-auth', () => ({
  getServerSession: jest.fn(),
}));

describe('Orders API', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('GET /api/orders', () => {
    it('should fetch orders with default pagination', async () => {
      const mockOrders = {
        orders: [
          {
            id: 'order-1',
            orderNumber: 'ORD-123456',
            customerEmail: 'test@example.com',
            customerName: 'Test User',
            totalAmount: 99.99,
            status: 'PENDING',
            paymentStatus: 'PENDING',
            createdAt: new Date(),
            itemCount: 2,
          },
        ],
        total: 1,
        page: 1,
        limit: 20,
        totalPages: 1,
      };

      mockOrderService.getOrders.mockResolvedValue(mockOrders);

      const request = createMockRequest('GET', '/api/orders');
      const response = await getOrders(request);
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data.success).toBe(true);
      expect(data.orders).toHaveLength(1);
      expect(data.pagination.total).toBe(1);
    });

    it('should handle filtering parameters', async () => {
      const mockOrders = {
        orders: [],
        total: 0,
        page: 1,
        limit: 20,
        totalPages: 0,
      };

      mockOrderService.getOrders.mockResolvedValue(mockOrders);

      const request = createMockRequest('GET', '/api/orders?status=SHIPPED&customerEmail=test@example.com');
      const response = await getOrders(request);

      expect(mockOrderService.getOrders).toHaveBeenCalledWith({
        status: 'SHIPPED',
        customerEmail: 'test@example.com',
        page: 1,
        limit: 20,
      });
    });
  });

  describe('POST /api/orders', () => {
    it('should create a new order', async () => {
      const mockOrder = {
        id: 'order-1',
        orderNumber: 'ORD-123456',
        customerEmail: 'test@example.com',
        customerName: 'Test User',
        customerPhone: '+1234567890',
        shippingAddress: {
          firstName: 'Test',
          lastName: 'User',
          address1: '123 Test St',
          city: 'Test City',
          state: 'TS',
          postalCode: '12345',
          country: 'US',
        },
        billingAddress: null,
        subtotalAmount: 89.99,
        taxAmount: 7.65,
        shippingAmount: 0,
        totalAmount: 97.64,
        status: 'PENDING',
        paymentStatus: 'PENDING',
        notes: null,
        items: [
          {
            id: 'item-1',
            productId: 'product-1',
            product: {
              id: 'product-1',
              name: 'Test Product',
              price: 89.99,
              images: ['test.jpg'],
            },
            quantity: 1,
            size: 'M',
            color: 'Blue',
            unitPrice: 89.99,
            totalPrice: 89.99,
          },
        ],
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockOrderService.createOrder.mockResolvedValue({
        order: mockOrder as any,
        reservationId: 'reservation-1',
      });

      const orderData = {
        customerEmail: 'test@example.com',
        customerName: 'Test User',
        customerPhone: '+1234567890',
        shippingAddress: {
          firstName: 'Test',
          lastName: 'User',
          address1: '123 Test St',
          city: 'Test City',
          state: 'TS',
          postalCode: '12345',
          country: 'US',
        },
        items: [
          {
            productId: 'product-1',
            quantity: 1,
            size: 'M',
            color: 'Blue',
            unitPrice: 89.99,
          },
        ],
      };

      const request = createMockRequest('POST', '/api/orders', orderData);
      const response = await createOrder(request);
      const data = await response.json();

      expect(response.status).toBe(201);
      expect(data.success).toBe(true);
      expect(data.order.orderNumber).toBe('ORD-123456');
      expect(data.reservationId).toBe('reservation-1');
    });

    it('should handle validation errors', async () => {
      const invalidOrderData = {
        customerEmail: 'invalid-email',
        // Missing required fields
      };

      const request = createMockRequest('POST', '/api/orders', invalidOrderData);
      const response = await createOrder(request);
      const data = await response.json();

      expect(response.status).toBe(400);
      expect(data.error).toBe('Validation failed');
      expect(data.details).toBeDefined();
    });
  });

  describe('GET /api/orders/[id]', () => {
    it('should fetch a single order by ID', async () => {
      const mockOrder = {
        id: 'order-1',
        orderNumber: 'ORD-123456',
        customerEmail: 'test@example.com',
        customerName: 'Test User',
        totalAmount: 99.99,
        status: 'PENDING',
        paymentStatus: 'PENDING',
        items: [],
        statusHistory: [],
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockOrderService.getOrderById.mockResolvedValue(mockOrder as any);

      const request = createMockRequest('GET', '/api/orders/order-1');
      const response = await getOrder(request, { params: Promise.resolve({ id: 'order-1' }) });
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data.success).toBe(true);
      expect(data.order.id).toBe('order-1');
    });

    it('should return 404 for non-existent order', async () => {
      mockOrderService.getOrderById.mockResolvedValue(null);

      const request = createMockRequest('GET', '/api/orders/non-existent');
      const response = await getOrder(request, { params: Promise.resolve({ id: 'non-existent' }) });
      const data = await response.json();

      expect(response.status).toBe(404);
      expect(data.error).toBe('Order not found');
    });
  });
});