/* eslint-disable prettier/prettier */
import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Request,
} from '@nestjs/common';
import { CartsService } from './carts.service';
import { AddToCartDto } from './dto/add-to-cart.dto';
import { UpdateCartItemDto } from './dto/update-cart-item.dto';

@Controller('carts')
export class CartsController {
  constructor(private readonly cartsService: CartsService) {}

  @Get()
  getCart(@Request() req) {
    return this.cartsService.getCart(req.user.userId);
  }

  @Post('add')
  addToCart(@Request() req, @Body() addToCartDto: AddToCartDto) {
    return this.cartsService.addToCart(req.user.userId, addToCartDto);
  }

  @Patch('items/:itemId')
  updateCartItem(
    @Request() req,
    @Param('itemId') itemId: string,
    @Body() updateCartItemDto: UpdateCartItemDto,
  ) {
    return this.cartsService.updateCartItem(
      req.user.userId,
      itemId,
      updateCartItemDto,
    );
  }

  @Delete('items/:itemId')
  removeFromCart(@Request() req, @Param('itemId') itemId: string) {
    return this.cartsService.removeFromCart(req.user.userId, itemId);
  }

  @Delete()
  clearCart(@Request() req) {
    return this.cartsService.clearCart(req.user.userId);
  }
}
