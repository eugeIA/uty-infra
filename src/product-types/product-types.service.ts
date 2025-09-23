/* eslint-disable prettier/prettier */
import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { ProductType, ProductTypeDocument } from './schemas/product-type.schema';
import { CreateProductTypeDto } from './dto/create-product-type.dto';
import { UpdateProductTypeDto } from './dto/update-product-type.dto';

@Injectable()
export class ProductTypesService {
  constructor(
    @InjectModel(ProductType.name) private productTypeModel: Model<ProductTypeDocument>,
  ) {}

  async create(createProductTypeDto: CreateProductTypeDto): Promise<ProductType> {
    const createdProductType = new this.productTypeModel(createProductTypeDto);
    return createdProductType.save();
  }

  async findAll(): Promise<ProductType[]> {
    return this.productTypeModel.find().exec();
  }

  async findOne(id: string): Promise<ProductType> {
    const type = await this.productTypeModel.findById(id).exec();
    if (!type) {
      throw new NotFoundException(`Product type with ID ${id} not found`);
    }
    return type;
  }

  async update(id: string, updateProductTypeDto: UpdateProductTypeDto): Promise<ProductType> {
    const updatedType = await this.productTypeModel
      .findByIdAndUpdate(id, updateProductTypeDto, { new: true })
      .exec();
    
    if (!updatedType) {
      throw new NotFoundException(`Product type with ID ${id} not found`);
    }
    return updatedType;
  }

  async remove(id: string): Promise<ProductType> {
    const deletedType = await this.productTypeModel.findByIdAndDelete(id).exec();
    if (!deletedType) {
      throw new NotFoundException(`Product type with ID ${id} not found`);
    }
    return deletedType;
  }
}