/* eslint-disable prettier/prettier */
import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import {
  ProductBrand,
  ProductBrandDocument,
} from './schemas/product-brand.schema';
import { CreateProductBrandDto } from './dto/create-product-brand.dto';
import { UpdateProductBrandDto } from './dto/update-product-brand.dto';

@Injectable()
export class ProductBrandsService {
  constructor(
    @InjectModel(ProductBrand.name)
    private productBrandModel: Model<ProductBrandDocument>,
  ) {}

  async create(
    createProductBrandDto: CreateProductBrandDto,
  ): Promise<ProductBrand> {
    const createdProductBrand = new this.productBrandModel(
      createProductBrandDto,
    );
    return createdProductBrand.save();
  }

  async findAll(): Promise<ProductBrand[]> {
    return this.productBrandModel.find().exec();
  }

  async findOne(id: string): Promise<ProductBrand> {
    const brand = await this.productBrandModel.findById(id).exec();
    if (!brand) {
      throw new NotFoundException(`Product brand with ID ${id} not found`);
    }
    return brand;
  }

  async update(
    id: string,
    updateProductBrandDto: UpdateProductBrandDto,
  ): Promise<ProductBrand> {
    const updatedBrand = await this.productBrandModel
      .findByIdAndUpdate(id, updateProductBrandDto, { new: true })
      .exec();

    if (!updatedBrand) {
      throw new NotFoundException(`Product brand with ID ${id} not found`);
    }
    return updatedBrand;
  }

  async remove(id: string): Promise<ProductBrand> {
    const deletedBrand = await this.productBrandModel
      .findByIdAndDelete(id)
      .exec();
    if (!deletedBrand) {
      throw new NotFoundException(`Product brand with ID ${id} not found`);
    }
    return deletedBrand;
  }
}
