/* eslint-disable prettier/prettier */
import {
  ForbiddenException,
  Inject,
  Injectable,
  NotFoundException,
  Logger,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Shop, ShopDocument } from './schemas/shop.schema';
import { CreateShopDto } from './dto/create-shop.dto';
import { UpdateShopDto } from './dto/update-shop.dto';
import { Cache } from 'cache-manager';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { UserDocument } from 'src/users/schemas/users.schema';

@Injectable()
export class ShopsService {
  private readonly logger = new Logger(ShopsService.name);

  constructor(
    @InjectModel(Shop.name) private shopModel: Model<ShopDocument>,
    @Inject(CACHE_MANAGER) private cacheManager: Cache,
  ) {}

  private readonly SHOPS_ALL_KEY = 'shops:all';
  private readonly SHOP_KEY_PREFIX = 'shop:';

  private readonly userPopulationFields = 'username verified_phone';
  private async _invalidateShopsCache() {
    this.logger.log('Invalidating shops cache...');
    await this.cacheManager.del(this.SHOPS_ALL_KEY);
  }

  async create(createShopDto: CreateShopDto, user: UserDocument): Promise<Shop> {
    const createdShop = new this.shopModel({
      ...createShopDto,
      user: user._id,
    });
    const saved = await createdShop.save();
    await this._invalidateShopsCache();
    return saved;
  }

  async findAll(): Promise<Shop[]> {
    const cachedData = await this.cacheManager.get<Shop[]>(this.SHOPS_ALL_KEY);
    if (cachedData) {
      this.logger.log('Serving shops from CACHE');
      return cachedData;
    }

    this.logger.log('Serving shops from DB');

    const shops = await this.shopModel
      .find()
      .populate('user', this.userPopulationFields).exec();
    await this.cacheManager.set(this.SHOPS_ALL_KEY, shops);
    return shops;
  }

  async findOne(id: string): Promise<Shop> {
    const cacheKey = `${this.SHOP_KEY_PREFIX}${id}`;
    const cachedData = await this.cacheManager.get<Shop>(cacheKey);
    if (cachedData) {
      this.logger.log(`Serving shop ${id} from CACHE`)
      return cachedData;
    }

    this.logger.log(`Serving shop ${id} from DB`);
    const shop = await this.shopModel
      .findById(id)
      .populate('user', this.userPopulationFields)
      .exec();
    if (!shop) {
      throw new NotFoundException(`Shop with ID ${id} not found`);
    }

    await this.cacheManager.set(cacheKey, shop);
    return shop;
  }

  async findShopByUserId(userId: string): Promise<any> {
    try {
      const shop = await this.shopModel
        .findOne({ user: userId })
        .populate('user').exec();
      if (!shop) {
        throw new NotFoundException(`Shop not found for user ID ${userId}`);
      }
      return shop;
    } catch (error) {
      this.logger.warn(`Error finding shop for user ID ${userId}: ${error}`)
      // console.error();
      throw error;
    }
  }

  async update(
    id: string,
    updateShopDto: UpdateShopDto,
    user: UserDocument,
  ): Promise<Shop> {
    const updatedShop = await this.shopModel
      .findOneAndUpdate({ _id: id, user: user.id }, updateShopDto, {
        new: true,
      })
      .exec();

    if (!updatedShop) {
      const shopExists = await this.shopModel.findById(id).exec();
      if (shopExists) {
        throw new ForbiddenException('You are not allowed to update this shop.');
      } else {
        throw new NotFoundException(`Shop with ID ${id} not found`);
      }
    }
    await this._invalidateShopsCache();
    await this.cacheManager.del(`${this.SHOP_KEY_PREFIX}${id}`);
    return updatedShop;
  }

  async remove(id: string, user: UserDocument): Promise<Shop> {
    const deletedShop = await this.shopModel
      .findOneAndDelete({ _id: id, user: user.id })
      .exec();
    if (!deletedShop) {
      const shopExists = await this.shopModel.findById(id).exec();
      if (shopExists) {
        throw new ForbiddenException('You are not allowed to delete this shop.');
      } else {
        throw new NotFoundException(`Shop with ID ${id} not found`);
      }
    }
    await this._invalidateShopsCache();
    await this.cacheManager.del(`${this.SHOP_KEY_PREFIX}${id}`);
    return deletedShop;
  }
}