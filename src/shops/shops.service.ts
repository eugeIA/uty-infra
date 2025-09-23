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
import { S3Service } from '../aws/s3.service';
import { Express } from 'express';

@Injectable()
export class ShopsService {
  private readonly logger = new Logger(ShopsService.name);

  constructor(
    @InjectModel(Shop.name) private shopModel: Model<ShopDocument>,
    @Inject(CACHE_MANAGER) private cacheManager: Cache,
    private readonly s3Service: S3Service,
  ) {}

  private readonly SHOPS_ALL_KEY = 'shops:all';
  private readonly SHOP_KEY_PREFIX = 'shop:';

  private readonly userPopulationFields = 'username verified_phone';
  private async _invalidateShopsCache() {
    this.logger.log('Invalidating shops cache...');
    await this.cacheManager.del(this.SHOPS_ALL_KEY);
  }

  private _extractS3KeyFromUrl(url: string): string | null {
    if (!url) return null;
    try {
      const parsedUrl = new URL(url);
      return parsedUrl.pathname.substring(1); // Remove leading '/'
    } catch (e) {
      this.logger.error(`Could not parse S3 URL to extract key: ${url}`, e.stack);
      return null;
    }
  }

  async create(
    createShopDto: CreateShopDto,
    user: UserDocument,
    files: { logo?: Express.Multer.File[]; ownerIdCard?: Express.Multer.File[] },
  ): Promise<Shop> {
    const { logo, ownerIdCard, ...restOfDto } = createShopDto;

    const uploadedFileUrls: { logo?: string; identityCard?: string } = {};
    const keysToDelete: string[] = [];

    try {
      if (files.logo && files.logo[0]) {
        const { url, key } = await this.s3Service.uploadFile(files.logo[0]);
        uploadedFileUrls.logo = url;
        keysToDelete.push(key);
      }

      if (files.ownerIdCard && files.ownerIdCard[0]) {
        const { url, key } = await this.s3Service.uploadFile(
          files.ownerIdCard[0],
        );
        uploadedFileUrls.identityCard = url;
        keysToDelete.push(key);
      }

      const createdShop = new this.shopModel({
        ...restOfDto,
        user: user._id,
        logo: uploadedFileUrls.logo,
        ownerIdCard: uploadedFileUrls.identityCard,
      });
      const saved = await createdShop.save();

      console.log("shop created:", saved)
      await this._invalidateShopsCache();
      return saved;
    } catch (error) {
      this.logger.error(
        `Shop creation failed. Rolling back ${keysToDelete.length} S3 uploads.`,
        error.stack,
      );
      if (keysToDelete.length > 0) {
        await Promise.all(
          keysToDelete.map((key) => this.s3Service.deleteFile(key)),
        ).catch((e) =>
          this.logger.error(
            'An error occurred during S3 rollback, some files may not have been deleted.',
            e.stack,
          ),
        );
      }
      throw error;
    }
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
    user: any,
    files?: { logo?: Express.Multer.File[]; ownerIdCard?: Express.Multer.File[] },
  ): Promise<any> {
    const existingShop = await this.shopModel.findById(id).exec();

    if (!existingShop) {
      throw new NotFoundException(`Shop with ID ${id} not found`);
    }

    if (existingShop.user.toString() !== user._id.toString()) {
      throw new ForbiddenException('You are not allowed to update this shop.');
    }

    const updatePayload: any = { ...updateShopDto };
    const newlyUploadedKeys: string[] = [];
    const oldKeysToDelete: string[] = [];

    try {
      // Handle logo update
      if (files?.logo && files.logo[0]) {
        const { url, key } = await this.s3Service.uploadFile(files.logo[0]);
        updatePayload.logo = url;
        newlyUploadedKeys.push(key);
        if (existingShop.logo) {
          const oldKey = this._extractS3KeyFromUrl(existingShop.logo);
          if (oldKey) oldKeysToDelete.push(oldKey);
        }
      }

      // Handle identity card update
      if (files?.ownerIdCard && files.ownerIdCard[0]) {
        const { url, key } = await this.s3Service.uploadFile(
          files.ownerIdCard[0],
        );
        updatePayload.ownerIdCard = url;
        newlyUploadedKeys.push(key);
        if (existingShop.ownerIdCard) {
          const oldKey = this._extractS3KeyFromUrl(existingShop.ownerIdCard);
          if (oldKey) oldKeysToDelete.push(oldKey);
        }
      }

      const updatedShop = await this.shopModel
        .findByIdAndUpdate(id, updatePayload, { new: true })
        .exec();

      // If update is successful, delete old files from S3
      if (oldKeysToDelete.length > 0) {
        this.logger.log(`Deleting ${oldKeysToDelete.length} old files from S3.`);
        await Promise.all(
          oldKeysToDelete.map((key) => this.s3Service.deleteFile(key)),
        ).catch((e) =>
          this.logger.error(
            'An error occurred during old files deletion, some files may still exist in S3.',
            e.stack,
          ),
        );
      }

      await this._invalidateShopsCache();
      await this.cacheManager.del(`${this.SHOP_KEY_PREFIX}${id}`);
      return updatedShop;
    } catch (error) {
      this.logger.error(
        `Shop update failed. Rolling back ${newlyUploadedKeys.length} new S3 uploads.`,
        error.stack,
      );
      if (newlyUploadedKeys.length > 0) {
        await Promise.all(
          newlyUploadedKeys.map((key) => this.s3Service.deleteFile(key)),
        ).catch((e) =>
          this.logger.error(
            'An error occurred during S3 rollback for update, some new files may not have been deleted.',
            e.stack,
          ),
        );
      }
      throw error;
    }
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