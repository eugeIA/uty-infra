/* eslint-disable prettier/prettier */
import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Category, CategoryDocument } from './schemas/category.schema';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';
import { Cache } from 'cache-manager';

@Injectable()
export class CategoriesService {
  constructor(
    @InjectModel(Category.name) private categoryModel: Model<CategoryDocument>,
    @Inject('CACHE_MANAGER') private cacheManager: Cache,
  ) {}

  private readonly CATEGORIES_ALL_KEY = 'categories:all';
  private readonly CATEGORY_KEY_PREFIX = 'category:';

  private async _invalidateCategoriesCache() {
    console.log('Invalidating categories cache...');
    await this.cacheManager.del(this.CATEGORIES_ALL_KEY);
  }

  async create(createCategoryDto: CreateCategoryDto): Promise<Category> {
    const createdCategory = new this.categoryModel(createCategoryDto);
    const saved = await createdCategory.save();
    await this._invalidateCategoriesCache();
    return saved;
  }

  async findAll(): Promise<Category[]> {
    const cachedData = await this.cacheManager.get<Category[]>(this.CATEGORIES_ALL_KEY);
    if (cachedData) {
      console.log('Serving categories from CACHE');
      return cachedData;
    } 

    console.log('Serving categories from DB');
    const categories = await this.categoryModel.find().exec();

    console.log("categories finded: ", categories.length)
    await this.cacheManager.set(this.CATEGORIES_ALL_KEY, categories);
    return categories;
  }

  async findOne(id: string): Promise<Category> {
    const cacheKey = `${this.CATEGORY_KEY_PREFIX}${id}`;
    const cachedData = await this.cacheManager.get<Category>(cacheKey);
    if (cachedData) {
      console.log(`Serving category ${id} from CACHE`);
      return cachedData;
    }

    console.log(`Serving category ${id} from DB`);
    const category = await this.categoryModel.findById(id).exec();
    if (!category) {
      throw new NotFoundException(`Category with ID ${id} not found`);
    }

    await this.cacheManager.set(cacheKey, category);
    return category;
  }

  async update(id: string, updateCategoryDto: UpdateCategoryDto): Promise<Category> {
    const updatedCategory = await this.categoryModel
      .findByIdAndUpdate(id, updateCategoryDto, { new: true })
      .exec();

    if (!updatedCategory) {
      throw new NotFoundException(`Category with ID ${id} not found`);
    }
    await this._invalidateCategoriesCache();
    await this.cacheManager.del(`${this.CATEGORY_KEY_PREFIX}${id}`);
    return updatedCategory;
  }

  async remove(id: string): Promise<Category> {
    const deletedCategory = await this.categoryModel.findByIdAndDelete(id).exec();
    if (!deletedCategory) {
      throw new NotFoundException(`Category with ID ${id} not found`);
    }
    await this._invalidateCategoriesCache();
    await this.cacheManager.del(`${this.CATEGORY_KEY_PREFIX}${id}`);
    return deletedCategory;
  }
}