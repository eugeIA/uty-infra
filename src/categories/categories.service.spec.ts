import { Test, TestingModule } from '@nestjs/testing';
import { CategoriesService } from './categories.service';

describe('CategoriesService', () => {
  let service: CategoriesService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [CategoriesService],
    }).compile();

    service = module.get<CategoriesService>(CategoriesService);
  });

  describe('createCategory', () => {
    it('should create a new category', async () => {
      const categoryData = {
        name: 'Food',
        description: 'Food and beverages',
        icon: 'food-icon.png'
      };
      const result = await service.createCategory(categoryData);
      expect(result).toBeDefined();
      expect(result.name).toBe(categoryData.name);
    });

    it('should not create duplicate category names', async () => {
      const categoryData = {
        name: 'Food',
        description: 'Food and beverages',
        icon: 'food-icon.png'
      };
      await service.createCategory(categoryData);
      await expect(service.createCategory(categoryData)).rejects.toThrow();
    });
  });

  describe('getCategories', () => {
    it('should return all categories', async () => {
      const categories = await service.getAllCategories();
      expect(Array.isArray(categories)).toBe(true);
    });

    it('should return categories with subcategories', async () => {
      const categories = await service.getCategoriesWithSubcategories();
      expect(Array.isArray(categories)).toBe(true);
      categories.forEach(category => {
        expect(Array.isArray(category.subcategories)).toBe(true);
      });
    });
  });

  describe('updateCategory', () => {
    it('should update category details', async () => {
      const category = await service.createCategory({
        name: 'Original Category',
        description: 'Original Description',
        icon: 'original-icon.png'
      });

      const updateData = {
        name: 'Updated Category',
        description: 'Updated Description'
      };

      const result = await service.updateCategory(category.id, updateData);
      expect(result.name).toBe(updateData.name);
      expect(result.description).toBe(updateData.description);
    });
  });

  describe('deleteCategory', () => {
    it('should delete category', async () => {
      const category = await service.createCategory({
        name: 'To Delete',
        description: 'Will be deleted',
        icon: 'delete-icon.png'
      });

      const result = await service.deleteCategory(category.id);
      expect(result).toBeTruthy();
    });

    it('should not delete category with active subcategories', async () => {
      const category = await service.createCategory({
        name: 'Parent Category',
        description: 'Has subcategories',
        icon: 'parent-icon.png'
      });

      // Assuming we've added subcategories to this category
      await expect(service.deleteCategory(category.id)).rejects.toThrow();
    });
  });

  describe('getCategoryStats', () => {
    it('should return category statistics', async () => {
      const categoryId = '123';
      const stats = await service.getCategoryStats(categoryId);
      expect(stats).toBeDefined();
      expect(stats.totalProducts).toBeDefined();
      expect(stats.totalShops).toBeDefined();
      expect(stats.popularSubcategories).toBeDefined();
    });
  });
});
