/* eslint-disable prettier/prettier */
import { Controller, Get, Post, Body, Param, Patch } from '@nestjs/common';
import { DeliveryPersonsService } from './delivery-persons.service';
import { CreateDeliveryPersonDto } from './dto/create-delivery-person.dto';

@Controller('delivery-persons')
export class DeliveryPersonsController {
  constructor(
    private readonly deliveryPersonsService: DeliveryPersonsService,
  ) {}

  @Post()
  create(@Body() createDeliveryPersonDto: CreateDeliveryPersonDto) {
    return this.deliveryPersonsService.create(createDeliveryPersonDto);
  }

  @Get()
  findAll() {
    return this.deliveryPersonsService.findAll();
  }

  @Get('available')
  findAvailable() {
    return this.deliveryPersonsService.findAvailable();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.deliveryPersonsService.findOne(id);
  }

  @Patch(':id/availability/:status')
  updateAvailability(@Param('id') id: string, @Param('status') status: string) {
    return this.deliveryPersonsService.updateAvailability(
      id,
      status === 'true',
    );
  }

  @Patch(':id/rating/:rating')
  updateRating(@Param('id') id: string, @Param('rating') rating: string) {
    return this.deliveryPersonsService.updateRating(id, Number(rating));
  }
}
