import { Test, TestingModule } from '@nestjs/testing';
import { OrdersService } from './orders.service';

describe('OrdersService', () => {
  let service: OrdersService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [OrdersService],
    }).compile();

    service = module.get<OrdersService>(OrdersService);
  });

  describe('createOrder', () => {
    it('should create a new order', async () => {
      const orderData = {
        userId: '123',
        items: [
          { productId: '1', quantity: 2, price: 10.99 },
          { productId: '2', quantity: 1, price: 15.99 }
        ],
        totalAmount: 37.97,
        status: 'PENDING',
        deliveryAddress: '123 Main St'
      };
      const result = await service.createOrder(orderData);
      expect(result).toBeDefined();
      expect(result.userId).toBe(orderData.userId);
      expect(result.totalAmount).toBe(orderData.totalAmount);
    });
  });

  describe('getOrders', () => {
    it('should return orders for a specific user', async () => {
      const userId = '123';
      const orders = await service.getOrdersByUserId(userId);
      expect(Array.isArray(orders)).toBe(true);
    });

    it('should return orders by status', async () => {
      const status = 'PENDING';
      const orders = await service.getOrdersByStatus(status);
      orders.forEach(order => {
        expect(order.status).toBe(status);
      });
    });
  });

  describe('updateOrderStatus', () => {
    it('should update order status', async () => {
      const order = await service.createOrder({
        userId: '123',
        items: [{ productId: '1', quantity: 1, price: 10.99 }],
        totalAmount: 10.99,
        status: 'PENDING',
        deliveryAddress: '123 Main St'
      });

      const result = await service.updateOrderStatus(order.id, 'CONFIRMED');
      expect(result.status).toBe('CONFIRMED');
    });
  });

  describe('cancelOrder', () => {
    it('should cancel an order', async () => {
      const order = await service.createOrder({
        userId: '123',
        items: [{ productId: '1', quantity: 1, price: 10.99 }],
        totalAmount: 10.99,
        status: 'PENDING',
        deliveryAddress: '123 Main St'
      });

      const result = await service.cancelOrder(order.id);
      expect(result.status).toBe('CANCELLED');
    });

    it('should not cancel a delivered order', async () => {
      const order = await service.createOrder({
        userId: '123',
        items: [{ productId: '1', quantity: 1, price: 10.99 }],
        totalAmount: 10.99,
        status: 'DELIVERED',
        deliveryAddress: '123 Main St'
      });

      await expect(service.cancelOrder(order.id)).rejects.toThrow();
    });
  });

  describe('getOrderDetails', () => {
    it('should return detailed order information', async () => {
      const order = await service.createOrder({
        userId: '123',
        items: [{ productId: '1', quantity: 1, price: 10.99 }],
        totalAmount: 10.99,
        status: 'PENDING',
        deliveryAddress: '123 Main St'
      });

      const result = await service.getOrderDetails(order.id);
      expect(result).toBeDefined();
      expect(result.items).toBeDefined();
      expect(result.userId).toBe(order.userId);
    });
  });
});