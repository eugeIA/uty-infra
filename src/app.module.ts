/* eslint-disable prettier/prettier */
import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { UsersModule } from './users/users.module';
import { GeoModule } from './common/geo/geo.module';
import { CategoriesModule } from './categories/categories.module';
import { SubcategoriesModule } from './subcategories/subcategories.module';
import { CurrenciesModule } from './currencies/currencies.module';
import { ProductBrandsModule } from './product-brands/product-brands.module';
import { ProductTypesModule } from './product-types/product-types.module';
import { ShopsModule } from './shops/shops.module';
import { AnnouncementsModule } from './announcements/announcements.module';
import { CartsModule } from './carts/carts.module';
// import { AuthModule } from './auth/auth.module';
import { OrdersModule } from './orders/orders.module';
// import { DeliveriesModule } from './deliveries/deliveries.module';
import { DeliveryPersonsModule } from './delivery-persons/delivery-persons.module';
// import { BillingModule } from './billing/billing.module';
import { BillingsModule } from './billings/billings.module';
import { NotificationsModule } from './notifications/notifications.module';
import { InvoicesModule } from './invoices/invoices.module';
import { AuthModule } from './auth/auth.module';
import { ThrottlerModule } from '@nestjs/throttler';
import { OtpModule } from './otp/otp.module';
import { AwsModule } from './aws/aws.module';
import { FirebaseModule } from './firebase/firebase.module';
import {CacheModule} from './cache/cache.module';
import { EventEmitterModule } from '@nestjs/event-emitter';
import { WebhooksModule } from './webhooks/webhooks.module';
// import { AssetsModule } from './assets/assets.module';

@Module({
  imports: [
    EventEmitterModule.forRoot({
      wildcard: true, // Permet d'utiliser des jokers comme '**' pour les écouteurs d'événements
    }),
    ConfigModule.forRoot(),
    ThrottlerModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService): any => ([
        {
          name: 'default',
          ttl: parseInt(config.get('THROTTLE_TTL') || '60', 10),
          limit: parseInt(config.get('THROTTLE_LIMIT') || '100', 10),
        },
      ]),
    }),
    MongooseModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: async (config: ConfigService) => {
        return {
          uri: config.get<string>('MONGODB_URI'),
          useNewUrlParser: true,
          useUnifiedTopology: true,
        };
      },
      inject: [ConfigService],
    }),
    CacheModule,
    GeoModule,
    UsersModule,
    CategoriesModule,
    SubcategoriesModule,
    CurrenciesModule,
    ProductBrandsModule,
    ProductTypesModule,
    ShopsModule,
    AnnouncementsModule,
    CartsModule,
    OrdersModule,
    // DeliveriesModule,
    DeliveryPersonsModule,
    BillingsModule,
    NotificationsModule,
    InvoicesModule,
    AuthModule,
    OtpModule,
    AwsModule,
    FirebaseModule,
    WebhooksModule,
    // AssetsModule,
  ],
})
export class AppModule {}
