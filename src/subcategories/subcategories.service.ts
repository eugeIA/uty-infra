/* eslint-disable prettier/prettier */
import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Subcategory, SubcategoryDocument } from './schemas/subcategory.schema';
import { CreateSubcategoryDto } from './dto/create-subcategory.dto';
import { UpdateSubcategoryDto } from './dto/update-subcategory.dto';

@Injectable()
export class SubcategoriesService {
  constructor(
    @InjectModel(Subcategory.name) private subcategoryModel: Model<SubcategoryDocument>,
  ) {}

  async create(createSubcategoryDto: CreateSubcategoryDto): Promise<Subcategory> {
    const createdSubcategory = new this.subcategoryModel(createSubcategoryDto);
    return createdSubcategory.save();
  }

  async findAll(): Promise<Subcategory[]> {
    return this.subcategoryModel.find().populate('category').exec();
  }

  async findOne(id: string): Promise<Subcategory> {
    const subcategory = await this.subcategoryModel.findById(id).populate('category').exec();
    if (!subcategory) {
      throw new NotFoundException(`Subcategory with ID ${id} not found`);
    }
    return subcategory;
  }

  async findByCategory(categoryId: string): Promise<Subcategory[]> {
    return this.subcategoryModel.find({ category: categoryId }).populate('category').exec();
  }

  async update(id: string, updateSubcategoryDto: UpdateSubcategoryDto): Promise<Subcategory> {
    const updatedSubcategory = await this.subcategoryModel
      .findByIdAndUpdate(id, updateSubcategoryDto, { new: true })
      .populate('category')
      .exec();
    
    if (!updatedSubcategory) {
      throw new NotFoundException(`Subcategory with ID ${id} not found`);
    }
    return updatedSubcategory;
  }

  async remove(id: string): Promise<Subcategory> {
    const deletedSubcategory = await this.subcategoryModel.findByIdAndDelete(id).exec();
    if (!deletedSubcategory) {
      throw new NotFoundException(`Subcategory with ID ${id} not found`);
    }
    return deletedSubcategory;
  }
}
