import { Test, TestingModule } from '@nestjs/testing';
import { DeliveriesService } from './deliveries.service';

describe('DeliveriesService', () => {
  let service: DeliveriesService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [DeliveriesService],
    }).compile();

    service = module.get<DeliveriesService>(DeliveriesService);
  });

  describe('createDelivery', () => {
    it('should create a new delivery', async () => {
      const deliveryData = {
        orderId: '123',
        deliveryPersonId: '456',
        status: 'PENDING',
        estimatedDeliveryTime: new Date(Date.now() + 3600000),
        deliveryAddress: '123 Main St',
        customerContact: '+1234567890'
      };
      const result = await service.createDelivery(deliveryData);
      expect(result).toBeDefined();
      expect(result.orderId).toBe(deliveryData.orderId);
      expect(result.status).toBe('PENDING');
    });
  });

  describe('getDeliveries', () => {
    it('should return deliveries by status', async () => {
      const status = 'IN_PROGRESS';
      const deliveries = await service.getDeliveriesByStatus(status);
      deliveries.forEach(delivery => {
        expect(delivery.status).toBe(status);
      });
    });

    it('should return deliveries for a specific delivery person', async () => {
      const deliveryPersonId = '456';
      const deliveries = await service.getDeliveriesByDeliveryPerson(deliveryPersonId);
      expect(Array.isArray(deliveries)).toBe(true);
    });
  });

  describe('updateDeliveryStatus', () => {
    it('should update delivery status', async () => {
      const delivery = await service.createDelivery({
        orderId: '123',
        deliveryPersonId: '456',
        status: 'PENDING',
        estimatedDeliveryTime: new Date(Date.now() + 3600000),
        deliveryAddress: '123 Main St',
        customerContact: '+1234567890'
      });

      const result = await service.updateDeliveryStatus(delivery.id, 'IN_PROGRESS');
      expect(result.status).toBe('IN_PROGRESS');
    });
  });

  describe('assignDeliveryPerson', () => {
    it('should assign delivery person to delivery', async () => {
      const delivery = await service.createDelivery({
        orderId: '123',
        status: 'PENDING',
        estimatedDeliveryTime: new Date(Date.now() + 3600000),
        deliveryAddress: '123 Main St',
        customerContact: '+1234567890'
      });

      const deliveryPersonId = '789';
      const result = await service.assignDeliveryPerson(delivery.id, deliveryPersonId);
      expect(result.deliveryPersonId).toBe(deliveryPersonId);
    });
  });

  describe('updateDeliveryLocation', () => {
    it('should update delivery current location', async () => {
      const delivery = await service.createDelivery({
        orderId: '123',
        deliveryPersonId: '456',
        status: 'IN_PROGRESS',
        estimatedDeliveryTime: new Date(Date.now() + 3600000),
        deliveryAddress: '123 Main St',
        customerContact: '+1234567890'
      });

      const location = {
        latitude: 48.8566,
        longitude: 2.3522
      };

      const result = await service.updateDeliveryLocation(delivery.id, location);
      expect(result.currentLocation).toEqual(location);
    });
  });

  describe('completeDelivery', () => {
    it('should mark delivery as completed', async () => {
      const delivery = await service.createDelivery({
        orderId: '123',
        deliveryPersonId: '456',
        status: 'IN_PROGRESS',
        estimatedDeliveryTime: new Date(Date.now() + 3600000),
        deliveryAddress: '123 Main St',
        customerContact: '+1234567890'
      });

      const result = await service.completeDelivery(delivery.id);
      expect(result.status).toBe('DELIVERED');
      expect(result.deliveryCompletedAt).toBeDefined();
    });
  });
});