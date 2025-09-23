import { Test, TestingModule } from '@nestjs/testing';
import { ShopsController } from './shops.controller';
import { ShopsService } from './shops.service';

describe('ShopsController', () => {
  let controller: ShopsController;
  let service: ShopsService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [ShopsController],
      providers: [
        {
          provide: ShopsService,
          useValue: {
            createShop: jest.fn(),
            getAllShops: jest.fn(),
            getShopsByCategory: jest.fn(),
            updateShop: jest.fn(),
            getShopProducts: jest.fn(),
            toggleShopStatus: jest.fn(),
            getShopAnalytics: jest.fn(),
            searchShops: jest.fn()
          }
        }
      ],
    }).compile();

    controller = module.get<ShopsController>(ShopsController);
    service = module.get<ShopsService>(ShopsService);
  });

  describe('createShop', () => {
    it('should create a new shop', async () => {
      const shopDto = {
        name: 'Test Shop',
        description: 'Test Description',
        address: '123 Shop St',
        phone: '+1234567890',
        ownerId: '123',
        categories: ['food', 'beverages']
      };
      
      const mockShop = {
        id: '1',
        ...shopDto,
        isActive: true,
        createdAt: new Date()
      };

      jest.spyOn(service, 'createShop').mockResolvedValue(mockShop);

      const result = await controller.createShop(shopDto);
      expect(result).toEqual(mockShop);
    });
  });

  describe('getAllShops', () => {
    it('should return all shops', async () => {
      const mockShops = [
        {
          id: '1',
          name: 'Shop 1',
          isActive: true
        },
        {
          id: '2',
          name: 'Shop 2',
          isActive: true
        }
      ];

      jest.spyOn(service, 'getAllShops').mockResolvedValue(mockShops);

      const result = await controller.getAllShops();
      expect(result).toEqual(mockShops);
    });
  });

  describe('getShopsByCategory', () => {
    it('should return shops by category', async () => {
      const category = 'food';
      const mockShops = [
        {
          id: '1',
          name: 'Food Shop',
          categories: ['food']
        }
      ];

      jest.spyOn(service, 'getShopsByCategory').mockResolvedValue(mockShops);

      const result = await controller.getShopsByCategory(category);
      expect(result).toEqual(mockShops);
    });
  });

  describe('updateShop', () => {
    it('should update shop details', async () => {
      const shopId = '1';
      const updateDto = {
        name: 'Updated Shop',
        description: 'Updated Description'
      };

      const mockShop = {
        id: shopId,
        ...updateDto,
        updatedAt: new Date()
      };

      jest.spyOn(service, 'updateShop').mockResolvedValue(mockShop);

      const result = await controller.updateShop(shopId, updateDto);
      expect(result.name).toBe(updateDto.name);
    });
  });

  describe('getShopProducts', () => {
    it('should return shop products', async () => {
      const shopId = '1';
      const mockProducts = [
        {
          id: '1',
          name: 'Product 1',
          price: 29.99
        }
      ];

      jest.spyOn(service, 'getShopProducts').mockResolvedValue(mockProducts);

      const result = await controller.getShopProducts(shopId);
      expect(result).toEqual(mockProducts);
    });
  });

  describe('toggleShopStatus', () => {
    it('should toggle shop status', async () => {
      const shopId = '1';
      const mockShop = {
        id: shopId,
        isActive: false,
        updatedAt: new Date()
      };

      jest.spyOn(service, 'toggleShopStatus').mockResolvedValue(mockShop);

      const result = await controller.toggleShopStatus(shopId);
      expect(result.isActive).toBe(false);
    });
  });

  describe('getShopAnalytics', () => {
    it('should return shop analytics', async () => {
      const shopId = '1';
      const mockAnalytics = {
        totalOrders: 100,
        totalRevenue: 2999.99,
        averageOrderValue: 29.99
      };

      jest.spyOn(service, 'getShopAnalytics').mockResolvedValue(mockAnalytics);

      const result = await controller.getShopAnalytics(shopId);
      expect(result).toEqual(mockAnalytics);
    });
  });

  describe('searchShops', () => {
    it('should search shops', async () => {
      const query = 'food';
      const mockShops = [
        {
          id: '1',
          name: 'Food Shop',
          categories: ['food']
        }
      ];

      jest.spyOn(service, 'searchShops').mockResolvedValue(mockShops);

      const result = await controller.searchShops(query);
      expect(result).toEqual(mockShops);
    });
  });
});