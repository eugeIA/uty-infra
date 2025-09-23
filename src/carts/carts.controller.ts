/* eslint-disable prettier/prettier */
import {
  Controller,
  Post,
  Body,
  Get,
  Delete,
  Param,
  UseGuards,
} from '@nestjs/common';
import { CartsService } from './carts.service';
import { AddItemDto } from './dto/add-item.dto'; // L'import existe déjà, mais on s'assure qu'il pointe vers le nouveau fichier
import { JwtAuthGuard } from 'src/auth/guards/jwt-auth.guard';
import { GetUser } from 'src/auth/decorators/get-user.decorator';
import { UserDocument } from 'src/users/schemas/users.schema';

@Controller('carts')
@UseGuards(JwtAuthGuard)
export class CartsController {
  constructor(private readonly cartsService: CartsService) {}

  @Post('items')
  addItemToCart(@GetUser() user: UserDocument, @Body() itemDto: AddItemDto) {
    return this.cartsService.addItem(user.id, itemDto);
  }

  @Get()
  getCart(@GetUser() user: UserDocument) {
    return this.cartsService.getCart(user.id);
  }

  @Delete('items/:itemId')
  removeItemFromCart(
    @GetUser() user: UserDocument,
    @Param('itemId') itemId: string,
  ) {
    return this.cartsService.removeItem(user.id, itemId);
  }

  @Delete()
  clearCart(@GetUser() user: UserDocument) {
    return this.cartsService.clearCart(user.id);
  }
}