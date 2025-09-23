import { Test, TestingModule } from '@nestjs/testing';
import { CartsController } from './carts.controller';
import { CartsService } from './carts.service';

describe('CartsController', () => {
  let controller: CartsController;
  let service: CartsService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [CartsController],
      providers: [
        {
          provide: CartsService,
          useValue: {
            addToCart: jest.fn(),
            getCartByUserId: jest.fn(),
            updateCartItemQuantity: jest.fn(),
            removeFromCart: jest.fn(),
            clearCart: jest.fn(),
            calculateCartTotal: jest.fn()
          }
        }
      ],
    }).compile();

    controller = module.get<CartsController>(CartsController);
    service = module.get<CartsService>(CartsService);
  });

  describe('addToCart', () => {
    it('should add item to cart', async () => {
      const cartItemDto = {
        userId: '123',
        productId: '456',
        quantity: 2,
        price: 29.99
      };
      
      const mockCartItem = {
        id: '1',
        ...cartItemDto,
        createdAt: new Date()
      };

      jest.spyOn(service, 'addToCart').mockResolvedValue(mockCartItem);

      const result = await controller.addToCart(cartItemDto);
      expect(result).toEqual(mockCartItem);
    });
  });

  describe('getCart', () => {
    it('should return cart for user', async () => {
      const userId = '123';
      const mockCart = {
        userId,
        items: [
          {
            id: '1',
            productId: '456',
            quantity: 2,
            price: 29.99
          }
        ],
        total: 59.98
      };

      jest.spyOn(service, 'getCartByUserId').mockResolvedValue(mockCart);

      const result = await controller.getCart(userId);
      expect(result).toEqual(mockCart);
    });
  });

  describe('updateCartItemQuantity', () => {
    it('should update cart item quantity', async () => {
      const itemId = '1';
      const quantity = 3;
      
      const mockCartItem = {
        id: itemId,
        quantity,
        updatedAt: new Date()
      };

      jest.spyOn(service, 'updateCartItemQuantity').mockResolvedValue(mockCartItem);

      const result = await controller.updateCartItemQuantity(itemId, { quantity });
      expect(result.quantity).toBe(quantity);
    });
  });

  describe('removeFromCart', () => {
    it('should remove item from cart', async () => {
      const itemId = '1';
      
      jest.spyOn(service, 'removeFromCart').mockResolvedValue(true);

      const result = await controller.removeFromCart(itemId);
      expect(result).toBeTruthy();
    });
  });

  describe('clearCart', () => {
    it('should clear user cart', async () => {
      const userId = '123';
      
      jest.spyOn(service, 'clearCart').mockResolvedValue(true);

      const result = await controller.clearCart(userId);
      expect(result).toBeTruthy();
    });
  });

  describe('getCartTotal', () => {
    it('should return cart total', async () => {
      const userId = '123';
      const total = 59.98;

      jest.spyOn(service, 'calculateCartTotal').mockResolvedValue(total);

      const result = await controller.getCartTotal(userId);
      expect(result).toEqual({ total });
    });
  });
});