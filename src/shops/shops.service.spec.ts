import { Test, TestingModule } from '@nestjs/testing';
import { ShopsService } from './shops.service';

describe('ShopsService', () => {
  let service: ShopsService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [ShopsService],
    }).compile();

    service = module.get<ShopsService>(ShopsService);
  });

  describe('createShop', () => {
    it('should create a new shop', async () => {
      const shopData = {
        name: 'Test Shop',
        description: 'Test Description',
        address: '123 Shop St',
        phone: '+1234567890',
        ownerId: '123',
        categories: ['food', 'beverages']
      };
      const result = await service.createShop(shopData);
      expect(result).toBeDefined();
      expect(result.name).toBe(shopData.name);
      expect(result.ownerId).toBe(shopData.ownerId);
    });
  });

  describe('getShops', () => {
    it('should return all shops', async () => {
      const shops = await service.getAllShops();
      expect(Array.isArray(shops)).toBe(true);
    });

    it('should return shops by category', async () => {
      const category = 'food';
      const shops = await service.getShopsByCategory(category);
      shops.forEach(shop => {
        expect(shop.categories).toContain(category);
      });
    });
  });

  describe('updateShop', () => {
    it('should update shop details', async () => {
      const shop = await service.createShop({
        name: 'Original Shop',
        description: 'Original Description',
        address: '123 Shop St',
        phone: '+1234567890',
        ownerId: '123',
        categories: ['food']
      });

      const updateData = {
        name: 'Updated Shop',
        description: 'Updated Description'
      };

      const result = await service.updateShop(shop.id, updateData);
      expect(result.name).toBe(updateData.name);
      expect(result.description).toBe(updateData.description);
    });
  });

  describe('getShopProducts', () => {
    it('should return all products for a shop', async () => {
      const shopId = '123';
      const products = await service.getShopProducts(shopId);
      expect(Array.isArray(products)).toBe(true);
    });
  });

  describe('toggleShopStatus', () => {
    it('should toggle shop active status', async () => {
      const shop = await service.createShop({
        name: 'Test Shop',
        description: 'Test Description',
        address: '123 Shop St',
        phone: '+1234567890',
        ownerId: '123',
        categories: ['food']
      });

      const result = await service.toggleShopStatus(shop.id);
      expect(result.isActive).toBe(!shop.isActive);
    });
  });

  describe('getShopAnalytics', () => {
    it('should return shop analytics data', async () => {
      const shopId = '123';
      const analytics = await service.getShopAnalytics(shopId);
      expect(analytics).toBeDefined();
      expect(analytics.totalOrders).toBeDefined();
      expect(analytics.totalRevenue).toBeDefined();
      expect(analytics.averageOrderValue).toBeDefined();
    });
  });

  describe('searchShops', () => {
    it('should search shops by query', async () => {
      const searchQuery = 'food';
      const shops = await service.searchShops(searchQuery);
      expect(Array.isArray(shops)).toBe(true);
    });
  });
});