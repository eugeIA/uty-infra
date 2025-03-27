/* eslint-disable prettier/prettier */
import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Cart, CartDocument } from './schemas/cart.schema';
import { AddToCartDto } from './dto/add-to-cart.dto';
import { UpdateCartItemDto } from './dto/update-cart-item.dto';

@Injectable()
export class CartsService {
  constructor(@InjectModel(Cart.name) private cartModel: Model<CartDocument>) {}

  async getCart(userId: string): Promise<CartDocument> {
    let cart = await this.cartModel
      .findOne({ userId: new Types.ObjectId(userId) })
      .populate('products.productId')
      .exec();

    if (!cart) {
      cart = await this.cartModel.create({
        userId: new Types.ObjectId(userId),
        status: 'in progress',
        products: [],
      });
    }

    return cart;
  }

  async addToCart(
    userId: string,
    addToCartDto: AddToCartDto,
  ): Promise<CartDocument> {
    const cart = await this.getCart(userId);
    const existingProductIndex = cart.products.findIndex(
      (item) => item.productId.toString() === addToCartDto.productId,
    );

    if (existingProductIndex > -1) {
      cart.products[existingProductIndex].quantity += addToCartDto.quantity;
    } else {
      cart.products.push({
        productId: new Types.ObjectId(addToCartDto.productId),
        quantity: addToCartDto.quantity,
        status: 'not payed',
      });
    }

    return cart.save();
  }

  async updateCartItem(
    userId: string,
    productId: string,
    updateCartItemDto: UpdateCartItemDto,
  ): Promise<CartDocument> {
    const cart = await this.getCart(userId);
    const product = cart.products.find(
      (item) => item.productId.toString() === productId,
    );

    if (!product) {
      throw new NotFoundException('Cart product not found');
    }

    product.quantity = updateCartItemDto.quantity;
    return cart.save();
  }

  async removeFromCart(
    userId: string,
    productId: string,
  ): Promise<CartDocument> {
    const cart = await this.getCart(userId);
    cart.products = cart.products.filter(
      (item) => item.productId.toString() !== productId,
    );
    return cart.save();
  }

  async clearCart(userId: string): Promise<CartDocument> {
    const cart = await this.getCart(userId);
    cart.products = [];
    return cart.save();
  }

  async updateCartStatus(
    userId: string,
    status: 'in progress' | 'ordered',
  ): Promise<CartDocument> {
    const cart = await this.getCart(userId);
    cart.status = status;
    return cart.save();
  }

  async updateProductStatus(
    userId: string,
    productId: string,
    status: 'not payed' | 'ordered' | 'payed',
  ): Promise<CartDocument> {
    const cart = await this.getCart(userId);
    const product = cart.products.find(
      (item) => item.productId.toString() === productId,
    );

    if (!product) {
      throw new NotFoundException('Cart product not found');
    }

    product.status = status;
    return cart.save();
  }
}
