/* eslint-disable prettier/prettier */
import { Controller, Get, Post, Body, Param, Patch } from '@nestjs/common';
import { OrdersService } from './orders.service';
import { CreateOrderDto } from './dto/create-order.dto';

@Controller('orders')
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  @Post()
  create(@Body() createOrderDto: CreateOrderDto) {
    return this.ordersService.create(createOrderDto);
  }

  @Get()
  findAll() {
    return this.ordersService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.ordersService.findOne(id);
  }

  @Patch(':id/status/:status')
  updateStatus(@Param('id') id: string, @Param('status') status: string) {
    return this.ordersService.updateStatus(id, status);
  }

  @Patch(':id/assign/:deliveryPersonId')
  assignDeliveryPerson(
    @Param('id') id: string,
    @Param('deliveryPersonId') deliveryPersonId: string,
  ) {
    return this.ordersService.assignDeliveryPerson(id, deliveryPersonId);
  }
}