import { Test, TestingModule } from '@nestjs/testing';
import { CategoriesController } from './categories.controller';
import { CategoriesService } from './categories.service';

describe('CategoriesController', () => {
  let controller: CategoriesController;
  let service: CategoriesService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [CategoriesController],
      providers: [
        {
          provide: CategoriesService,
          useValue: {
            createCategory: jest.fn(),
            getAllCategories: jest.fn(),
            getCategoriesWithSubcategories: jest.fn(),
            updateCategory: jest.fn(),
            deleteCategory: jest.fn(),
            getCategoryStats: jest.fn(),
            searchCategories: jest.fn()
          }
        }
      ],
    }).compile();

    controller = module.get<CategoriesController>(CategoriesController);
    service = module.get<CategoriesService>(CategoriesService);
  });

  describe('createCategory', () => {
    it('should create a new category', async () => {
      const categoryDto = {
        name: 'Food',
        description: 'Food and beverages',
        icon: 'food-icon.png'
      };
      
      const mockCategory = {
        id: '1',
        ...categoryDto,
        createdAt: new Date()
      };

      jest.spyOn(service, 'createCategory').mockResolvedValue(mockCategory);

      const result = await controller.createCategory(categoryDto);
      expect(result).toEqual(mockCategory);
    });
  });

  describe('getAllCategories', () => {
    it('should return all categories', async () => {
      const mockCategories = [
        {
          id: '1',
          name: 'Food',
          description: 'Food and beverages'
        }
      ];

      jest.spyOn(service, 'getAllCategories').mockResolvedValue(mockCategories);

      const result = await controller.getAllCategories();
      expect(result).toEqual(mockCategories);
    });
  });

  describe('getCategoriesWithSubcategories', () => {
    it('should return categories with subcategories', async () => {
      const mockCategories = [
        {
          id: '1',
          name: 'Food',
          subcategories: [
            { id: '1', name: 'Italian' }
          ]
        }
      ];

      jest.spyOn(service, 'getCategoriesWithSubcategories').mockResolvedValue(mockCategories);

      const result = await controller.getCategoriesWithSubcategories();
      expect(result).toEqual(mockCategories);
    });
  });

  describe('updateCategory', () => {
    it('should update category', async () => {
      const categoryId = '1';
      const updateDto = {
        name: 'Updated Food',
        description: 'Updated description'
      };

      const mockCategory = {
        id: categoryId,
        ...updateDto,
        updatedAt: new Date()
      };

      jest.spyOn(service, 'updateCategory').mockResolvedValue(mockCategory);

      const result = await controller.updateCategory(categoryId, updateDto);
      expect(result.name).toBe(updateDto.name);
    });
  });

  describe('deleteCategory', () => {
    it('should delete category', async () => {
      const categoryId = '1';
      
      jest.spyOn(service, 'deleteCategory').mockResolvedValue(true);

      const result = await controller.deleteCategory(categoryId);
      expect(result).toBeTruthy();
    });
  });

  describe('getCategoryStats', () => {
    it('should return category statistics', async () => {
      const categoryId = '1';
      const mockStats = {
        totalProducts: 50,
        totalShops: 10,
        popularSubcategories: ['Italian', 'French']
      };

      jest.spyOn(service, 'getCategoryStats').mockResolvedValue(mockStats);

      const result = await controller.getCategoryStats(categoryId);
      expect(result).toEqual(mockStats);
    });
  });

  describe('searchCategories', () => {
    it('should search categories', async () => {
      const query = 'food';
      const mockCategories = [
        {
          id: '1',
          name: 'Food',
          description: 'Food and beverages'
        }
      ];

      jest.spyOn(service, 'searchCategories').mockResolvedValue(mockCategories);

      const result = await controller.searchCategories(query);
      expect(result).toEqual(mockCategories);
    });
  });
});
