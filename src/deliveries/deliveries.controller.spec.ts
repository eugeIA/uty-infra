import { Test, TestingModule } from '@nestjs/testing';
import { DeliveriesController } from './deliveries.controller';
import { DeliveriesService } from './deliveries.service';

describe('DeliveriesController', () => {
  let controller: DeliveriesController;
  let service: DeliveriesService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [DeliveriesController],
      providers: [
        {
          provide: DeliveriesService,
          useValue: {
            createDelivery: jest.fn(),
            getDeliveriesByStatus: jest.fn(),
            getDeliveriesByDeliveryPerson: jest.fn(),
            updateDeliveryStatus: jest.fn(),
            assignDeliveryPerson: jest.fn(),
            updateDeliveryLocation: jest.fn(),
            completeDelivery: jest.fn()
          }
        }
      ],
    }).compile();

    controller = module.get<DeliveriesController>(DeliveriesController);
    service = module.get<DeliveriesService>(DeliveriesService);
  });

  describe('createDelivery', () => {
    it('should create a new delivery', async () => {
      const deliveryDto = {
        orderId: '123',
        deliveryPersonId: '456',
        estimatedDeliveryTime: new Date(Date.now() + 3600000),
        deliveryAddress: '123 Main St',
        customerContact: '+1234567890'
      };
      
      const mockDelivery = {
        id: '1',
        ...deliveryDto,
        status: 'PENDING',
        createdAt: new Date()
      };

      jest.spyOn(service, 'createDelivery').mockResolvedValue(mockDelivery);

      const result = await controller.createDelivery(deliveryDto);
      expect(result).toEqual(mockDelivery);
    });
  });

  describe('getDeliveriesByStatus', () => {
    it('should return deliveries by status', async () => {
      const status = 'IN_PROGRESS';
      const mockDeliveries = [
        {
          id: '1',
          status,
          orderId: '123',
          deliveryPersonId: '456',
          createdAt: new Date()
        }
      ];

      jest.spyOn(service, 'getDeliveriesByStatus').mockResolvedValue(mockDeliveries);

      const result = await controller.getDeliveriesByStatus(status);
      expect(result).toEqual(mockDeliveries);
    });
  });

  describe('getDeliveryPersonDeliveries', () => {
    it('should return deliveries for a delivery person', async () => {
      const deliveryPersonId = '456';
      const mockDeliveries = [
        {
          id: '1',
          deliveryPersonId,
          status: 'IN_PROGRESS',
          orderId: '123',
          createdAt: new Date()
        }
      ];

      jest.spyOn(service, 'getDeliveriesByDeliveryPerson').mockResolvedValue(mockDeliveries);

      const result = await controller.getDeliveryPersonDeliveries(deliveryPersonId);
      expect(result).toEqual(mockDeliveries);
    });
  });

  describe('updateDeliveryStatus', () => {
    it('should update delivery status', async () => {
      const deliveryId = '1';
      const status = 'IN_PROGRESS';
      
      const mockDelivery = {
        id: deliveryId,
        status,
        updatedAt: new Date()
      };

      jest.spyOn(service, 'updateDeliveryStatus').mockResolvedValue(mockDelivery);

      const result = await controller.updateDeliveryStatus(deliveryId, { status });
      expect(result.status).toBe(status);
    });
  });

  describe('assignDeliveryPerson', () => {
    it('should assign delivery person to delivery', async () => {
      const deliveryId = '1';
      const deliveryPersonId = '456';
      
      const mockDelivery = {
        id: deliveryId,
        deliveryPersonId,
        status: 'ASSIGNED',
        updatedAt: new Date()
      };

      jest.spyOn(service, 'assignDeliveryPerson').mockResolvedValue(mockDelivery);

      const result = await controller.assignDeliveryPerson(deliveryId, { deliveryPersonId });
      expect(result.deliveryPersonId).toBe(deliveryPersonId);
    });
  });

  describe('updateDeliveryLocation', () => {
    it('should update delivery location', async () => {
      const deliveryId = '1';
      const location = {
        latitude: 48.8566,
        longitude: 2.3522
      };
      
      const mockDelivery = {
        id: deliveryId,
        currentLocation: location,
        updatedAt: new Date()
      };

      jest.spyOn(service, 'updateDeliveryLocation').mockResolvedValue(mockDelivery);

      const result = await controller.updateDeliveryLocation(deliveryId, location);
      expect(result.currentLocation).toEqual(location);
    });
  });

  describe('completeDelivery', () => {
    it('should complete delivery', async () => {
      const deliveryId = '1';
      const mockDelivery = {
        id: deliveryId,
        status: 'DELIVERED',
        deliveryCompletedAt: new Date()
      };

      jest.spyOn(service, 'completeDelivery').mockResolvedValue(mockDelivery);

      const result = await controller.completeDelivery(deliveryId);
      expect(result.status).toBe('DELIVERED');
    });
  });
});