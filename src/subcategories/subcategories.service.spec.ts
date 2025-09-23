import { Test, TestingModule } from '@nestjs/testing';
import { SubcategoriesService } from './subcategories.service';

describe('SubcategoriesService', () => {
  let service: SubcategoriesService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [SubcategoriesService],
    }).compile();

    service = module.get<SubcategoriesService>(SubcategoriesService);
  });

  describe('createSubcategory', () => {
    it('should create a new subcategory', async () => {
      const subcategoryData = {
        name: 'Italian Food',
        description: 'Italian cuisine and dishes',
        categoryId: '123',
        icon: 'italian-food-icon.png'
      };
      const result = await service.createSubcategory(subcategoryData);
      expect(result).toBeDefined();
      expect(result.name).toBe(subcategoryData.name);
      expect(result.categoryId).toBe(subcategoryData.categoryId);
    });

    it('should not create duplicate subcategory names within same category', async () => {
      const subcategoryData = {
        name: 'Italian Food',
        description: 'Italian cuisine and dishes',
        categoryId: '123',
        icon: 'italian-food-icon.png'
      };
      await service.createSubcategory(subcategoryData);
      await expect(service.createSubcategory(subcategoryData)).rejects.toThrow();
    });
  });

  describe('getSubcategories', () => {
    it('should return all subcategories for a category', async () => {
      const categoryId = '123';
      const subcategories = await service.getSubcategoriesByCategory(categoryId);
      expect(Array.isArray(subcategories)).toBe(true);
    });

    it('should return subcategory with products', async () => {
      const subcategoryId = '456';
      const subcategory = await service.getSubcategoryWithProducts(subcategoryId);
      expect(subcategory).toBeDefined();
      expect(Array.isArray(subcategory.products)).toBe(true);
    });
  });

  describe('updateSubcategory', () => {
    it('should update subcategory details', async () => {
      const subcategory = await service.createSubcategory({
        name: 'Original Subcategory',
        description: 'Original Description',
        categoryId: '123',
        icon: 'original-icon.png'
      });

      const updateData = {
        name: 'Updated Subcategory',
        description: 'Updated Description'
      };

      const result = await service.updateSubcategory(subcategory.id, updateData);
      expect(result.name).toBe(updateData.name);
      expect(result.description).toBe(updateData.description);
    });
  });

  describe('deleteSubcategory', () => {
    it('should delete subcategory', async () => {
      const subcategory = await service.createSubcategory({
        name: 'To Delete',
        description: 'Will be deleted',
        categoryId: '123',
        icon: 'delete-icon.png'
      });

      const result = await service.deleteSubcategory(subcategory.id);
      expect(result).toBeTruthy();
    });

    it('should not delete subcategory with active products', async () => {
      const subcategory = await service.createSubcategory({
        name: 'Has Products',
        description: 'Subcategory with products',
        categoryId: '123',
        icon: 'products-icon.png'
      });

      // Assuming we've added products to this subcategory
      await expect(service.deleteSubcategory(subcategory.id)).rejects.toThrow();
    });
  });

  describe('moveSubcategory', () => {
    it('should move subcategory to different category', async () => {
      const subcategory = await service.createSubcategory({
        name: 'Move Me',
        description: 'Will be moved',
        categoryId: '123',
        icon: 'move-icon.png'
      });

      const newCategoryId = '456';
      const result = await service.moveSubcategory(subcategory.id, newCategoryId);
      expect(result.categoryId).toBe(newCategoryId);
    });
  });
});
