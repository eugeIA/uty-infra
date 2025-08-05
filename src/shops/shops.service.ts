/* eslint-disable prettier/prettier */
import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Shop, ShopDocument } from './schemas/shop.schema';
import { CreateShopDto } from './dto/create-shop.dto';
import { UpdateShopDto } from './dto/update-shop.dto';
import { Cache } from 'cache-manager';
import { CACHE_MANAGER } from '@nestjs/cache-manager';

@Injectable()
export class ShopsService {
  constructor(
    @InjectModel(Shop.name) private shopModel: Model<ShopDocument>,
    @Inject(CACHE_MANAGER) private cacheManager: Cache,
  ) {}

  private readonly SHOPS_ALL_KEY = 'shops:all';
  private readonly SHOP_KEY_PREFIX = 'shop:';

  private async _invalidateShopsCache() {
    console.log('Invalidating shops cache...');
    await this.cacheManager.del(this.SHOPS_ALL_KEY);
  }

  async create(createShopDto: CreateShopDto): Promise<Shop> {
    const createdShop = new this.shopModel(createShopDto);
    const saved = await createdShop.save();
    await this._invalidateShopsCache();
    return saved;
  }

  async findAll(): Promise<Shop[]> {
    const cachedData = await this.cacheManager.get<Shop[]>(this.SHOPS_ALL_KEY);
    if (cachedData) {
      console.log('Serving shops from CACHE');
      return cachedData;
    }

    console.log('Serving shops from DB');
    const shops = await this.shopModel.find().exec();
    await this.cacheManager.set(this.SHOPS_ALL_KEY, shops);
    return shops;
  }

  async findOne(id: string): Promise<Shop> {
    const cacheKey = `${this.SHOP_KEY_PREFIX}${id}`;
    const cachedData = await this.cacheManager.get<Shop>(cacheKey);
    if (cachedData) {
      console.log(`Serving shop ${id} from CACHE`);
      return cachedData;
    }

    console.log(`Serving shop ${id} from DB`);
    const shop = await this.shopModel.findById(id).exec();
    if (!shop) {
      throw new NotFoundException(`Shop with ID ${id} not found`);
    }

    await this.cacheManager.set(cacheKey, shop);
    return shop;
  }

  async findShopByUserId(userId: string): Promise<any> {
    try {
      const shop = await this.shopModel.findOne({ user: userId }).populate('user').exec();
      if (!shop) {
        throw new NotFoundException(`Shop not found for user ID ${userId}`);
      }
      return shop;
    } catch (error) {
      console.error(`Error finding shop for user ID ${userId}:`, error);
      throw error;
    }
  }

  async update(id: string, updateShopDto: UpdateShopDto): Promise<Shop> {
    const updatedShop = await this.shopModel
      .findByIdAndUpdate(id, updateShopDto, { new: true })
      .exec();

    if (!updatedShop) {
      throw new NotFoundException(`Shop with ID ${id} not found`);
    }
    await this._invalidateShopsCache();
    await this.cacheManager.del(`${this.SHOP_KEY_PREFIX}${id}`);
    return updatedShop;
  }

  async remove(id: string): Promise<Shop> {
    const deletedShop = await this.shopModel.findByIdAndDelete(id).exec();
    if (!deletedShop) {
      throw new NotFoundException(`Shop with ID ${id} not found`);
    }
    await this._invalidateShopsCache();
    await this.cacheManager.del(`${this.SHOP_KEY_PREFIX}${id}`);
    return deletedShop;
  }
}