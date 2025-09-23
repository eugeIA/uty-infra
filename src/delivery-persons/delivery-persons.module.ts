import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { DeliveryPersonsController } from './delivery-persons.controller';
import { DeliveryPersonsService } from './delivery-persons.service';
import {
  DeliveryPerson,
  DeliveryPersonSchema,
} from './schemas/delivery-person.schema';
import { Delivery, DeliverySchema } from '../deliveries/schemas/delivery.schema'; 
import { Order, OrderSchema } from '../orders/schemas/order.schema';
import { FirebaseModule } from '../firebase/firebase.module';
import { NotificationsModule } from '../notifications/notifications.module';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: DeliveryPerson.name, schema: DeliveryPersonSchema },
      { name: Delivery.name, schema: DeliverySchema },
      { name: Order.name, schema: OrderSchema },
    ]),
    FirebaseModule,
    NotificationsModule,
  ],
  controllers: [DeliveryPersonsController],
  providers: [DeliveryPersonsService],
  exports: [DeliveryPersonsService], // Export service to be used by other modules
})
export class DeliveryPersonsModule {}