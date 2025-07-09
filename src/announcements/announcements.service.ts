/* eslint-disable prettier/prettier */
import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel, getModelToken } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import {
  Announcement,
  AnnouncementDocument,
} from './schemas/announcement.schema';
import { CreateAnnouncementDto } from './dto/create-announcement.dto';
import { UpdateAnnouncementDto } from './dto/update-announcement.dto';
import { Cache } from 'cache-manager';
import { S3Service } from '../aws/s3.service';

@Injectable()
export class AnnouncementsService {
  constructor(
    @InjectModel(Announcement.name)
    private announcementModel: Model<AnnouncementDocument>,
    private readonly s3Service: S3Service,
    @Inject('CACHE_MANAGER') private cacheManager: Cache,
  ) {}

  private readonly ANNOUNCEMENTS_ALL_KEY = 'announcements:all';
  private readonly ANNOUNCEMENT_KEY_PREFIX = 'announcement:';

  private async _updateCachedListOnCreate(
    newAnnouncement: AnnouncementDocument,
  ) {
    try {
      const allAnnouncements = await this.cacheManager.get<Announcement[]>(
        this.ANNOUNCEMENTS_ALL_KEY,
      );
      if (allAnnouncements) {
        console.log('Updating "all announcements" cache on CREATE');
        allAnnouncements.unshift(newAnnouncement.toObject());
        await this.cacheManager.set(this.ANNOUNCEMENTS_ALL_KEY, allAnnouncements);
      }
    } catch (error) {
      console.error('Failed to update list cache on create:', error);
    }
  }

  private async _updateCachedListOnUpdate(
    updatedAnnouncement: any,
  ) {
    try {
      const allAnnouncements = await this.cacheManager.get<Announcement[]>(
        this.ANNOUNCEMENTS_ALL_KEY,
      );
      if (allAnnouncements) {
        console.log('Updating "all announcements" cache on UPDATE');
        const index = allAnnouncements.findIndex(
          (ann: any) => String(ann._id) === updatedAnnouncement._id.toString(),
        );
        if (index !== -1) {
          allAnnouncements[index] = updatedAnnouncement.toObject();
          await this.cacheManager.set(this.ANNOUNCEMENTS_ALL_KEY, allAnnouncements);
        }
      }
    } catch (error) {
      console.error('Failed to update list cache on update:', error);
    }
  }

  private async _updateCachedListOnDelete(id: string) {
    try {
      const allAnnouncements = await this.cacheManager.get<Announcement[]>(
        this.ANNOUNCEMENTS_ALL_KEY,
      );
      if (allAnnouncements) {
        console.log('Updating "all announcements" cache on DELETE');
        const updatedList = allAnnouncements.filter(
          (ann: any) => String(ann._id) !== id,
        );
        if (updatedList.length < allAnnouncements.length) {
          await this.cacheManager.set(this.ANNOUNCEMENTS_ALL_KEY, updatedList);
        }
      }
    } catch (error) {
      console.error('Failed to update list cache on delete:', error);
    }
  }

  async create(
    createAnnouncementDto: CreateAnnouncementDto,
    files?: Array<Express.Multer.File>,
  ): Promise<Announcement> {
    const imageUrls: string[] = [];
    if (files && files.length > 0) {
      // Uploader les images sur S3 en parallèle pour de meilleures performances
      const uploadPromises = files.map((file) =>
        this.s3Service.uploadFile(file),
      );
      const uploadResults = await Promise.all(uploadPromises);
      imageUrls.push(...uploadResults.map((result) => result.url));
    }

    try {
      const announcementData = {
        ...createAnnouncementDto,
        images: imageUrls, // Remplacer/définir les images avec celles qui ont été uploadées
      };

      const createdAnnouncement = new this.announcementModel(announcementData);
      const saved = await createdAnnouncement.save();
      const populatedAnnouncement = await saved.populate(['user', 'category', 'subcategory', 'brand', 'type', 'shop']);
      await this._updateCachedListOnCreate(populatedAnnouncement);
      return populatedAnnouncement;
    } catch (error) {
      // En cas d'échec de la sauvegarde en BDD, on supprime les images déjà uploadées
      if (imageUrls.length > 0) {
        console.error('Announcement creation failed, rolling back S3 uploads...');
        const deletePromises = imageUrls.map((imageUrl) => {
          try {
            const url = new URL(imageUrl);
            const key = url.pathname.substring(1);
            return this.s3Service.deleteFile(key);
          } catch (e) {
            console.error(`Failed to parse S3 URL for deletion: ${imageUrl}`, e);
            return Promise.resolve(); // Ne pas bloquer le rollback
          }
        });
        await Promise.all(deletePromises).catch(e => 
          console.error('An error occurred during S3 rollback, some images may not have been deleted.', e)
        );
      }
      // Propager l'erreur originale pour que le client soit notifié de l'échec
      throw error;
    }
  }

  async findAll(): Promise<Announcement[]> {
    const cachedData = await this.cacheManager.get<Announcement[]>(this.ANNOUNCEMENTS_ALL_KEY);
    if (cachedData) {
      console.log('Serving announcements from CACHE');
      return cachedData;
    }

    console.log('Serving announcements from DB');
    const announcements = await this.announcementModel
      .find()
      .populate('user')
      .populate('category')
      .populate('subcategory')
      .populate('brand')
      .populate('type')
      .populate('shop')
      .exec();
    
    await this.cacheManager.set(this.ANNOUNCEMENTS_ALL_KEY, announcements);
    return announcements;
  }

  async findOne(id: string): Promise<Announcement> {
    const cacheKey = `${this.ANNOUNCEMENT_KEY_PREFIX}${id}`;
    const cachedData = await this.cacheManager.get<Announcement>(cacheKey);
    if (cachedData) {
      console.log(`Serving announcement ${id} from CACHE`);
      return cachedData;
    }

    console.log(`Serving announcement ${id} from DB`);
    const announcement = await this.announcementModel
      .findById(id)
      .populate('user')
      .populate('category')
      .populate('subcategory')
      .populate('brand')
      .populate('type')
      .populate('shop')
      .exec();

    if (!announcement) {
      throw new NotFoundException(`Announcement with ID ${id} not found`);
    }

    await this.cacheManager.set(cacheKey, announcement);
    return announcement;
  }

  async findMyAnnouncements(userId: string): Promise<Announcement[]> {
    const announcements = await this.announcementModel
      .find({ user: userId })
      .populate('user')
      .populate('category')
      .populate('subcategory')
      .populate('brand')
      .populate('type')
      .populate('shop')
      .exec();
    return announcements;
  }

  async update(
    id: string,
    updateAnnouncementDto: UpdateAnnouncementDto,
  ): Promise<Announcement> {
    // 1. Récupérer l'annonce existante pour obtenir l'ancienne liste d'images
    const existingAnnouncement = await this.announcementModel.findById(id).lean();
    if (!existingAnnouncement) {
      throw new NotFoundException(`Announcement with ID ${id} not found`);
    }

    // 2. Identifier les images à supprimer (celles qui sont dans l'ancienne liste mais pas dans la nouvelle)
    const oldImages = existingAnnouncement.images || [];
    const newImages = updateAnnouncementDto.images || [];
    const imagesToDelete = oldImages.filter((img) => !newImages.includes(img));

    // 3. Supprimer ces images de S3
    if (imagesToDelete.length > 0) {
      console.log(`Deleting ${imagesToDelete.length} old images from S3...`);
      const deletePromises = imagesToDelete.map((imageUrl) => {
        try {
          const url = new URL(imageUrl);
          const key = url.pathname.substring(1); // Retirer le '/' au début
          return this.s3Service.deleteFile(key);
        } catch (error) {
          console.error(
            `URL S3 invalide ou échec de la suppression: ${imageUrl}`,
            error,
          );
          return Promise.resolve(); // Ne pas bloquer la mise à jour de l'annonce
        }
      });
      await Promise.all(deletePromises);
    }

    // 4. Mettre à jour l'annonce dans la base de données
    const updatedAnnouncement = await this.announcementModel
      .findByIdAndUpdate(id, updateAnnouncementDto, { new: true })
      .populate('user')
      .populate('category')
      .populate('subcategory')
      .populate('brand')
      .populate('type')
      .populate('shop')
      .exec();

    if (!updatedAnnouncement) {
      // Ce cas ne devrait théoriquement pas être atteint si findById a fonctionné, mais c'est une bonne sécurité.
      throw new NotFoundException(`Announcement with ID ${id} not found`);
    }

    // 5. Mettre à jour le cache
    await this._updateCachedListOnUpdate(updatedAnnouncement);
    await this.cacheManager.set(
      `${this.ANNOUNCEMENT_KEY_PREFIX}${id}`,
      updatedAnnouncement,
    );
    return updatedAnnouncement;
  }

  async remove(id: string): Promise<Announcement> {
    const deletedAnnouncement = await this.announcementModel
      .findByIdAndDelete(id)
      .exec();
    if (!deletedAnnouncement) {
      throw new NotFoundException(`Announcement with ID ${id} not found`);
    }

    // Supprimer les images associées de S3
    if (deletedAnnouncement.images && deletedAnnouncement.images.length > 0) {
      const deletePromises = deletedAnnouncement.images.map((imageUrl) => {
        try {
          const url = new URL(imageUrl);
          const key = url.pathname.substring(1); // Retirer le '/' au début
          return this.s3Service.deleteFile(key);
        } catch (error) {
          console.error(`URL S3 invalide ou échec de la suppression: ${imageUrl}`, error);
          return Promise.resolve(); // Ne pas bloquer la suppression de l'annonce
        }
      });
      await Promise.all(deletePromises);
    }

    await this._updateCachedListOnDelete(id);
    await this.cacheManager.del(`${this.ANNOUNCEMENT_KEY_PREFIX}${id}`);
    return deletedAnnouncement;
  }
}
