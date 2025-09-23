/* eslint-disable prettier/prettier */
import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
} from '@nestjs/common';
import { ProductBrandsService } from './product-brands.service';
import { CreateProductBrandDto } from './dto/create-product-brand.dto';
import { UpdateProductBrandDto } from './dto/update-product-brand.dto';

@Controller('product-brands')
export class ProductBrandsController {
  constructor(private readonly productBrandsService: ProductBrandsService) {}

  @Post()
  create(@Body() createProductBrandDto: CreateProductBrandDto) {
    return this.productBrandsService.create(createProductBrandDto);
  }

  @Get()
  findAll() {
    return this.productBrandsService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.productBrandsService.findOne(id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateProductBrandDto: UpdateProductBrandDto) {
    return this.productBrandsService.update(id, updateProductBrandDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.productBrandsService.remove(id);
  }
}