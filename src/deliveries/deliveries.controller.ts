/* eslint-disable prettier/prettier */
import { Controller, Get, Post, Body, Param, Patch } from '@nestjs/common';
import { DeliveriesService } from './deliveries.service';
import { CreateDeliveryDto } from './dto/create-delivery.dto';

@Controller('deliveries')
export class DeliveriesController {
  constructor(private readonly deliveriesService: DeliveriesService) {}

  @Post()
  create(@Body() createDeliveryDto: CreateDeliveryDto) {
    return this.deliveriesService.create(createDeliveryDto);
  }

  @Get()
  findAll() {
    return this.deliveriesService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.deliveriesService.findOne(id);
  }

  @Get('delivery-person/:id')
  findByDeliveryPerson(@Param('id') id: string) {
    return this.deliveriesService.findByDeliveryPerson(id);
  }

  @Patch(':id/status/:status')
  updateStatus(@Param('id') id: string, @Param('status') status: string) {
    return this.deliveriesService.updateStatus(id, status);
  }

  @Patch(':id/rating/:rating')
  updateRating(@Param('id') id: string, @Param('rating') rating: string) {
    return this.deliveriesService.updateRating(id, Number(rating));
  }
}