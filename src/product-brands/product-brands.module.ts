/* eslint-disable prettier/prettier */
import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { ProductBrandsController } from './product-brands.controller';
import { ProductBrandsService } from './product-brands.service';
import { ProductBrand, ProductBrandSchema } from './schemas/product-brand.schema';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: ProductBrand.name, schema: ProductBrandSchema }]),
  ],
  controllers: [ProductBrandsController],
  providers: [ProductBrandsService],
})
export class ProductBrandsModule {}
