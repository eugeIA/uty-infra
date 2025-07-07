import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { DeliveryPersonsController } from './delivery-persons.controller';
import { DeliveryPersonsService } from './delivery-persons.service';
import {
  DeliveryPerson,
  DeliveryPersonSchema,
} from './schemas/delivery-person.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: DeliveryPerson.name, schema: DeliveryPersonSchema },
    ]),
  ],
  controllers: [DeliveryPersonsController],
  providers: [DeliveryPersonsService],
  exports: [DeliveryPersonsService], // Export service to be used by other modules
})
export class DeliveryPersonsModule {}