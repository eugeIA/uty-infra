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
import { DeliveriesModule } from './deliveries/deliveries.module';
import { DeliveryPersonsModule } from './delivery-persons/delivery-persons.module';
// import { BillingModule } from './billing/billing.module';
import { BillingsModule } from './billings/billings.module';
import { NotificationsModule } from './notifications/notifications.module';
import { InvoicesModule } from './invoices/invoices.module';
import { AuthModule } from './auth/auth.module';

@Module({
  imports: [
    ConfigModule.forRoot(),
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
    DeliveriesModule,
    DeliveryPersonsModule,
    BillingsModule,
    NotificationsModule,
    InvoicesModule,
    AuthModule,
    // AuthModule,
  ],
})
export class AppModule {}
