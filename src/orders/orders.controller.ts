/* eslint-disable prettier/prettier */
import {
  Controller,
  Post,
  Body,
  Get,
  Param,
  Patch,
  UseGuards,
} from '@nestjs/common';
import { OrdersService } from './orders.service';
import { CreateOrderDto } from './dto/create-order.dto'; // Assurez-vous que l'import est correct
import { UpdateOrderStatusDto } from './dto/update-order-status.dto'; // Assurez-vous que l'import est correct
import { JwtAuthGuard } from 'src/auth/guards/jwt-auth.guard';
import { GetUser } from 'src/auth/decorators/get-user.decorator';
import { UserDocument } from 'src/users/schemas/users.schema';

@Controller('orders')
@UseGuards(JwtAuthGuard)
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  @Post()
  create(@GetUser() user: UserDocument, @Body() createOrderDto: CreateOrderDto) {
    return this.ordersService.create(user.id, createOrderDto);
  }

  @Get('my-orders')
  findAllForUser(@GetUser() user: UserDocument) {
    return this.ordersService.findAllForUser(user.id);
  }

  @Get(':id')
  findOne(@GetUser() user: UserDocument, @Param('id') id: string) {
    // Le service doit vérifier si l'utilisateur est autorisé à voir cette commande
    return this.ordersService.findOne(id, user);
  }

  @Patch(':id/status')
  updateStatus(
    @GetUser() user: UserDocument,
    @Param('id') id: string,
    @Body() updateOrderStatusDto: UpdateOrderStatusDto,
  ) {
    // Le service doit vérifier si l'utilisateur est autorisé à mettre à jour le statut (ex: propriétaire de la boutique)
    return this.ordersService.updateStatus(id, updateOrderStatusDto, user);
  }
}