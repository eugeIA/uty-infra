/* eslint-disable prettier/prettier */
import {
  Controller,
  Get,
  Patch,
  Param,
  Body,
  UseGuards,
} from '@nestjs/common';
import { DeliveryPersonsService } from './delivery-persons.service';
import { UpdateDeliveryStatusDto } from './dto/update-delivery-status.dto'; // Assurez-vous que l'import est correct
import { UpdateLocationDto } from './dto/update-location.dto'; // Assurez-vous que l'import est correct
import { JwtAuthGuard } from 'src/auth/guards/jwt-auth.guard';
import { RolesGuard } from 'src/auth/guards/roles.guard';
import { GetUser } from 'src/auth/decorators/get-user.decorator';
import { Roles } from 'src/auth/decorators/roles.decorator';
import { Role } from 'src/auth/enums/roles.enum';
import { UserDocument } from 'src/users/schemas/users.schema';

@Controller('delivery-persons')
@UseGuards(JwtAuthGuard, RolesGuard)
export class DeliveryPersonsController {
  constructor(private readonly deliveryPersonsService: DeliveryPersonsService) {}

  @Patch('deliveries/:deliveryId/status')
  // @Roles(Role.DeliveryPerson)
  updateDeliveryStatus(
    @GetUser() deliveryPerson: UserDocument,
    @Param('deliveryId') deliveryId: string,
    @Body() updateDto: UpdateDeliveryStatusDto,
  ) {
    return this.deliveryPersonsService.updateDeliveryStatus(
      deliveryPerson.id,
      deliveryId,
      updateDto,
    );
  }

  @Get('location')
  // @Roles(Role.DeliveryPerson)
  getDeliveryPersonLocation(@GetUser() deliveryPerson: UserDocument) {
    return this.deliveryPersonsService.getDeliveryPersonLocation(deliveryPerson.id);
  }

  @Patch('location')
  // @Roles(Role.DeliveryPerson)
  updateDeliveryPersonLocation(
    @GetUser() deliveryPerson: UserDocument,
    @Body() locationDto: UpdateLocationDto,
  ) {
    return this.deliveryPersonsService.updateDeliveryPersonLocation(deliveryPerson.id, locationDto);
  }
}