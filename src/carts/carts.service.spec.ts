import { Test, TestingModule } from '@nestjs/testing';
import { CartsService } from './carts.service';

describe('CartsService', () => {
  let service: CartsService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [CartsService],
    }).compile();

    service = module.get<CartsService>(CartsService);
  });

  describe('addToCart', () => {
    it('should add item to cart', async () => {
      const cartItem = {
        userId: '123',
        productId: '456',
        quantity: 2,
        price: 29.99
      };
      const result = await service.addToCart(cartItem);
      expect(result).toBeDefined();
      expect(result.quantity).toBe(cartItem.quantity);
      expect(result.price).toBe(cartItem.price);
    });

    it('should update quantity if item already exists', async () => {
      const userId = '123';
      const productId = '456';
      
      await service.addToCart({
        userId,
        productId,
        quantity: 1,
        price: 29.99
      });

      const result = await service.addToCart({
        userId,
        productId,
        quantity: 2,
        price: 29.99
      });

      expect(result.quantity).toBe(3);
    });
  });

  describe('getCart', () => {
    it('should return cart for specific user', async () => {
      const userId = '123';
      const cart = await service.getCartByUserId(userId);
      expect(Array.isArray(cart.items)).toBe(true);
      expect(cart.userId).toBe(userId);
    });
  });

  describe('updateCartItemQuantity', () => {
    it('should update item quantity in cart', async () => {
      const cartItem = await service.addToCart({
        userId: '123',
        productId: '456',
        quantity: 1,
        price: 29.99
      });

      const result = await service.updateCartItemQuantity(cartItem.id, 3);
      expect(result.quantity).toBe(3);
    });

    it('should remove item if quantity is 0', async () => {
      const cartItem = await service.addToCart({
        userId: '123',
        productId: '456',
        quantity: 1,
        price: 29.99
      });

      await service.updateCartItemQuantity(cartItem.id, 0);
      const cart = await service.getCartByUserId('123');
      expect(cart.items.find(item => item.id === cartItem.id)).toBeUndefined();
    });
  });

  describe('removeFromCart', () => {
    it('should remove item from cart', async () => {
      const cartItem = await service.addToCart({
        userId: '123',
        productId: '456',
        quantity: 1,
        price: 29.99
      });

      const result = await service.removeFromCart(cartItem.id);
      expect(result).toBeTruthy();
    });
  });

  describe('clearCart', () => {
    it('should clear all items from cart', async () => {
      const userId = '123';
      await service.addToCart({
        userId,
        productId: '456',
        quantity: 1,
        price: 29.99
      });

      const result = await service.clearCart(userId);
      expect(result).toBeTruthy();

      const cart = await service.getCartByUserId(userId);
      expect(cart.items).toHaveLength(0);
    });
  });

  describe('calculateCartTotal', () => {
    it('should calculate total price of cart items', async () => {
      const userId = '123';
      await service.addToCart({
        userId,
        productId: '456',
        quantity: 2,
        price: 29.99
      });
      await service.addToCart({
        userId,
        productId: '789',
        quantity: 1,
        price: 19.99
      });

      const total = await service.calculateCartTotal(userId);
      expect(total).toBe(79.97);
    });
  });
});