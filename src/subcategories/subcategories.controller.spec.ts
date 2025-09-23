/* eslint-disable prettier/prettier */
import { Test, TestingModule } from '@nestjs/testing';
import { SubcategoriesController } from './subcategories.controller';
import { SubcategoriesService } from './subcategories.service';

describe('SubcategoriesController', () => {
  let controller: SubcategoriesController;
  let service: SubcategoriesService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [SubcategoriesController],
      providers: [
        {
          provide: SubcategoriesService,
          useValue: {
            createSubcategory: jest.fn(),
            getSubcategoriesByCategory: jest.fn(),
            getSubcategoryWithProducts: jest.fn(),
            updateSubcategory: jest.fn(),
            deleteSubcategory: jest.fn(),
            moveSubcategory: jest.fn()
          }
        }
      ],
    }).compile();

    controller = module.get<SubcategoriesController>(SubcategoriesController);
    service = module.get<SubcategoriesService>(SubcategoriesService);
  });

  describe('createSubcategory', () => {
    it('should create a new subcategory', async () => {
      const subcategoryDto = {
        name: 'Italian Food',
        description: 'Italian cuisine and dishes',
        categoryId: '123',
        icon: 'italian-food-icon.png'
      };
      
      const mockSubcategory = {
        id: '1',
        ...subcategoryDto,
        createdAt: new Date()
      };

      jest.spyOn(service, 'createSubcategory').mockResolvedValue(mockSubcategory);

      const result = await controller.createSubcategory(subcategoryDto);
      expect(result).toEqual(mockSubcategory);
    });
  });

  describe('getSubcategoriesByCategory', () => {
    it('should return subcategories for a category', async () => {
      const categoryId = '123';
      const mockSubcategories = [
        {
          id: '1',
          name: 'Italian Food',
          categoryId
        }
      ];

      jest.spyOn(service, 'getSubcategoriesByCategory').mockResolvedValue(mockSubcategories);

      const result = await controller.getSubcategoriesByCategory(categoryId);
      expect(result).toEqual(mockSubcategories);
    });
  });

  describe('getSubcategoryWithProducts', () => {
    it('should return subcategory with products', async () => {
      const subcategoryId = '1';
      const mockSubcategory = {
        id: subcategoryId,
        name: 'Italian Food',
        products: [
          { id: '1', name: 'Pizza', price: 15.99 }
        ]
      };

      jest.spyOn(service, 'getSubcategoryWithProducts').mockResolvedValue(mockSubcategory);

      const result = await controller.getSubcategoryWithProducts(subcategoryId);
      expect(result).toEqual(mockSubcategory);
    });
  });

  describe('updateSubcategory', () => {
    it('should update subcategory', async () => {
      const subcategoryId = '1';
      const updateDto = {
        name: 'Updated Italian Food',
        description: 'Updated description'
      };

      const mockSubcategory = {
        id: subcategoryId,
        ...updateDto,
        updatedAt: new Date()
      };

      jest.spyOn(service, 'updateSubcategory').mockResolvedValue(mockSubcategory);

      const result = await controller.updateSubcategory(subcategoryId, updateDto);
      expect(result.name).toBe(updateDto.name);
    });
  });

  describe('deleteSubcategory', () => {
    it('should delete subcategory', async () => {
      const subcategoryId = '1';
      
      jest.spyOn(service, 'deleteSubcategory').mockResolvedValue(true);

      const result = await controller.deleteSubcategory(subcategoryId);
      expect(result).toBeTruthy();
    });
  });

  describe('moveSubcategory', () => {
    it('should move subcategory to different category', async () => {
      const subcategoryId = '1';
      const newCategoryId = '456';
      
      const mockSubcategory = {
        id: subcategoryId,
        categoryId: newCategoryId,
        updatedAt: new Date()
      };

      jest.spyOn(service, 'moveSubcategory').mockResolvedValue(mockSubcategory);

      const result = await controller.moveSubcategory(subcategoryId, { categoryId: newCategoryId });
      expect(result.categoryId).toBe(newCategoryId);
    });
  });
});
