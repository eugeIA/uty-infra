import { Test, TestingModule } from '@nestjs/testing';
import { OrdersController } from './orders.controller';
import { OrdersService } from './orders.service';

describe('OrdersController', () => {
  let controller: OrdersController;
  let service: OrdersService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [OrdersController],
      providers: [
        {
          provide: OrdersService,
          useValue: {
            createOrder: jest.fn(),
            getOrdersByUserId: jest.fn(),
            getOrdersByStatus: jest.fn(),
            updateOrderStatus: jest.fn(),
            cancelOrder: jest.fn(),
            getOrderDetails: jest.fn()
          }
        }
      ],
    }).compile();

    controller = module.get<OrdersController>(OrdersController);
    service = module.get<OrdersService>(OrdersService);
  });

  describe('createOrder', () => {
    it('should create a new order', async () => {
      const orderDto = {
        userId: '123',
        items: [
          { productId: '1', quantity: 2, price: 10.99 },
          { productId: '2', quantity: 1, price: 15.99 }
        ],
        totalAmount: 37.97,
        deliveryAddress: '123 Main St'
      };
      
      const mockOrder = {
        id: '1',
        ...orderDto,
        status: 'PENDING',
        createdAt: new Date()
      };

      jest.spyOn(service, 'createOrder').mockResolvedValue(mockOrder);

      const result = await controller.createOrder(orderDto);
      expect(result).toEqual(mockOrder);
    });
  });

  describe('getUserOrders', () => {
    it('should return orders for a user', async () => {
      const userId = '123';
      const mockOrders = [
        {
          id: '1',
          userId,
          items: [{ productId: '1', quantity: 1, price: 10.99 }],
          totalAmount: 10.99,
          status: 'PENDING',
          createdAt: new Date()
        }
      ];

      jest.spyOn(service, 'getOrdersByUserId').mockResolvedValue(mockOrders);

      const result = await controller.getUserOrders(userId);
      expect(result).toEqual(mockOrders);
    });
  });

  describe('getOrdersByStatus', () => {
    it('should return orders by status', async () => {
      const status = 'PENDING';
      const mockOrders = [
        {
          id: '1',
          status,
          items: [{ productId: '1', quantity: 1, price: 10.99 }],
          totalAmount: 10.99,
          createdAt: new Date()
        }
      ];

      jest.spyOn(service, 'getOrdersByStatus').mockResolvedValue(mockOrders);

      const result = await controller.getOrdersByStatus(status);
      expect(result).toEqual(mockOrders);
    });
  });

  describe('updateOrderStatus', () => {
    it('should update order status', async () => {
      const orderId = '1';
      const status = 'CONFIRMED';
      
      const mockOrder = {
        id: orderId,
        status,
        updatedAt: new Date()
      };

      jest.spyOn(service, 'updateOrderStatus').mockResolvedValue(mockOrder);

      const result = await controller.updateOrderStatus(orderId, { status });
      expect(result.status).toBe(status);
    });
  });

  describe('cancelOrder', () => {
    it('should cancel an order', async () => {
      const orderId = '1';
      const mockOrder = {
        id: orderId,
        status: 'CANCELLED',
        cancelledAt: new Date()
      };

      jest.spyOn(service, 'cancelOrder').mockResolvedValue(mockOrder);

      const result = await controller.cancelOrder(orderId);
      expect(result.status).toBe('CANCELLED');
    });
  });

  describe('getOrderDetails', () => {
    it('should return order details', async () => {
      const orderId = '1';
      const mockOrderDetails = {
        id: orderId,
        items: [{ productId: '1', quantity: 1, price: 10.99 }],
        totalAmount: 10.99,
        status: 'PENDING',
        createdAt: new Date()
      };

      jest.spyOn(service, 'getOrderDetails').mockResolvedValue(mockOrderDetails);

      const result = await controller.getOrderDetails(orderId);
      expect(result).toEqual(mockOrderDetails);
    });
  });
});