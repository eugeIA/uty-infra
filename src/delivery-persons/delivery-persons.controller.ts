import { Controller, Get, Post, Body, Patch, Param, UseGuards } from '@nestjs/common';
import { DeliveryPersonsService } from './delivery-persons.service';
import { CreateDeliveryPersonDto } from './dto/create-delivery-person.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('delivery-persons')
@UseGuards(JwtAuthGuard) // Secure all endpoints
export class DeliveryPersonsController {
  constructor(private readonly deliveryPersonsService: DeliveryPersonsService) {}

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

  @Patch(':id/availability')
  updateAvailability(
    @Param('id') id: string,
    @Body('isAvailable') isAvailable: boolean,
  ) {
    return this.deliveryPersonsService.updateAvailability(id, isAvailable);
  }
}