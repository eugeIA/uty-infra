/* eslint-disable prettier/prettier */
import { Inject, Injectable, NotFoundException, Logger } from '@nestjs/common';
import { InjectModel, getModelToken } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import {
  Announcement,
  AnnouncementDocument,
} from './schemas/announcement.schema';
import { CreateAnnouncementDto } from './dto/create-announcement.dto'; 
import { UserDocument } from '../users/schemas/users.schema';
import { UpdateAnnouncementDto } from './dto/update-announcement.dto';
import { Cache } from 'cache-manager';
import { S3Service } from '../aws/s3.service';
import { NotificationsService } from '../notifications/notifications.service';
import { EventEmitter2 } from '@nestjs/event-emitter'; // Corrected import

@Injectable()
export class AnnouncementsService {
  private readonly logger = new Logger(AnnouncementsService.name)
  private readonly userPopulationFields = 'username verified_phone';
  constructor(
    @InjectModel(Announcement.name)
    private announcementModel: Model<AnnouncementDocument>,
    private readonly s3Service: S3Service,
    private readonly notificationsService: NotificationsService,
    private eventEmitter: EventEmitter2,
    @Inject('CACHE_MANAGER') private cacheManager: Cache,
  ) {}

  private readonly ANNOUNCEMENTS_ALL_KEY = 'announcements:all';
  private readonly ANNOUNCEMENT_KEY_PREFIX = 'announcement:';
  private readonly ANNOUNCEMENTS_SELLER = 'announcements:';
  private readonly ANNOUNCEMENTS_BY_USER_KEY_PREFIX = 'announcements:user:';

  private getAnnouncementCacheKey(id: string): string {
    return `${this.ANNOUNCEMENT_KEY_PREFIX}${id}`;
  }

  private getUserAnnouncementsCacheKey(userId: string): string {
    return `${this.ANNOUNCEMENTS_BY_USER_KEY_PREFIX}${userId}`;
  }

  /**
   * Clears all caches related to an announcement.
   * This includes the general list, the specific announcement, and the user's list.
   * @param announcement - The announcement document, must contain _id and user fields.
   */
  private async _clearRelatedCaches(announcement: any) {
    const announcementId = announcement?._id?.toString();
    // Handles both populated user object and user ID string
    const userId = announcement.user?._id?.toString() || announcement.user?.toString();

    const keysToDel: string[] = [
      this.ANNOUNCEMENTS_ALL_KEY,
      this.getAnnouncementCacheKey(announcementId),
    ];

    if (userId) {
      keysToDel.push(this.getUserAnnouncementsCacheKey(userId));
    }

    this.logger.debug(`Clearing caches for keys: ${keysToDel.join(', ')}`);

    try {
      const deletionPromises = keysToDel.map(key => this.cacheManager.del(key));
      await Promise.all(deletionPromises);
    } catch (error) {
      this.logger.error('Failed to clear related caches', error.stack);
    }
  }

  async create(
    createAnnouncementDto: CreateAnnouncementDto,
    user: any,
    files?: Array<Express.Multer.File>,
  ): Promise<any> {
    const imageUrls: string[] = [];
    if (files && files.length > 0) {
      // console.log('product images:', files)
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
        user: user._id,
        images: imageUrls, // Remplacer/définir les images avec celles qui ont été uploadées
      };

      const createdAnnouncement = new this.announcementModel(announcementData);
      const saved: any = await createdAnnouncement.save();
      const populatedAnnouncement = await saved.populate([
        'user',
        'category', 'subcategory', 'currency', 'shop'
      ]);

      if (populatedAnnouncement.user) {
        this.notificationsService.sendPushNotification(
          populatedAnnouncement.user._id.toString(),
          'Annonce créée !',
          `Votre annonce "${populatedAnnouncement.name}" a été créée avec succès.`,
        );
      }

      this.eventEmitter.emit('announcement.created', {
        announcementId: saved._id.toString(),
        userId: populatedAnnouncement.user._id.toString(),
        name: populatedAnnouncement.name,
      });
      
      await this._clearRelatedCaches(populatedAnnouncement);

      return populatedAnnouncement;
    } catch (error) {
      // En cas d'échec de la sauvegarde en BDD, on supprime les images déjà uploadées
      if (imageUrls.length > 0) {
        this.logger.error('Announcement creation failed, rolling back S3 uploads...');
        const deletePromises = imageUrls.map((imageUrl) => {
          try {
            const url = new URL(imageUrl);
            const key = url.pathname.substring(1);
            return this.s3Service.deleteFile(key);
          } catch (e) {
            this.logger.error(`Failed to parse S3 URL for deletion: ${imageUrl}`, e.stack);
            return Promise.resolve(); // Ne pas bloquer le rollback
          }
        });
        await Promise.all(deletePromises).catch(e => 
          this.logger.error('An error occurred during S3 rollback, some images may not have been deleted.', e.stack)
        );
      }
      // Propager l'erreur originale pour que le client soit notifié de l'échec
      throw error;
    }
  }

  async findAll(): Promise<Announcement[]> {
    const cachedData = await this.cacheManager.get<Announcement[]>(this.ANNOUNCEMENTS_ALL_KEY);
    if (cachedData) {
      this.logger.debug('Serving announcements from CACHE');
      return cachedData;
    }

    this.logger.debug('Serving announcements from DB');
    const announcements = await this.announcementModel
      .find()
      .populate([
        { path: 'user', select: this.userPopulationFields },
        'category', 'subcategory', 'shop', 'currency'
      ])
      .exec();
    
    await this.cacheManager.set(this.ANNOUNCEMENTS_ALL_KEY, announcements);
    return announcements;
  }

  async findOne(id: string): Promise<Announcement> {
    const cacheKey = this.getAnnouncementCacheKey(id);
    const cachedData = await this.cacheManager.get<Announcement>(cacheKey);
    if (cachedData) {
      this.logger.debug(`Serving announcement ${id} from CACHE`);
      return cachedData;
    }

    this.logger.debug(`Serving announcement ${id} from DB and incrementing view count`);
    // Incrémente atomiquement le compteur de vues et récupère le document mis à jour
    const announcement = await this.announcementModel
      .findOne({_id: id})
      .populate([
        'user',
        'category', 'subcategory', 'shop', 'currency'
      ])
      .exec();

    if (!announcement) {
      throw new NotFoundException(`Announcement with ID ${id} not found`);
    }

    // Mettre à jour le cache pour cet élément spécifique
    await this.cacheManager.set(cacheKey, announcement);

    // Invalider la liste principale en cache car le nombre de vues a changé
    await this.cacheManager.del(this.ANNOUNCEMENTS_ALL_KEY);

    return announcement;
  }

  async findMyAnnouncements(userId: any): Promise<any> {
    const cacheKey = this.getUserAnnouncementsCacheKey(userId.toString());

    const cachedData = await this.cacheManager.get<Announcement[]>(cacheKey);
    if (cachedData) {
      this.logger.debug(`Serving announcements for user ${userId} from CACHE`);
      return cachedData;
    }

    this.logger.debug(`Serving announcements for user ${userId.toString()} from DB`);
    const announcements = await this.announcementModel
      .find({ user: userId })
      .populate([
        'user',
        'category', 'subcategory', 'shop', 'currency'
      ])
      .exec();

    await this.cacheManager.set(cacheKey, announcements);
    return announcements;
  }

  async update(
    id: string,
    updateAnnouncementDto: any,
    files?: Array<Express.Multer.File>,
    user?: any,
  ): Promise<any> {
    // 1. Récupérer l'annonce existante pour obtenir la liste d'images actuelle
    const existingAnnouncement = await this.announcementModel.findById(id).lean();
    if (!existingAnnouncement) {
      throw new NotFoundException(`Announcement with ID ${id} not found`);
    }

    const oldImages: string[] = existingAnnouncement.images || [];
    let keptImages: string[] = [...oldImages];

    // 2. Gérer la suppression des images spécifiées dans imagesToDelete
    const imagesToDelete = JSON.parse(updateAnnouncementDto.imagesToDelete) || [];
    // console.log("images to delete:", typeof imagesToDelete)
    if (imagesToDelete.length > 0) {
      this.logger.log(`Deleting ${imagesToDelete.length} old images from S3...`);
      const deletePromises = imagesToDelete.map((imageUrl) => {
        try {
          const url = new URL(imageUrl);
          const key = url.pathname.substring(1); // Retirer le '/' au début
          return this.s3Service.deleteFile(key);
        } catch (error) {
          this.logger.error(
            `Invalid S3 URL or deletion failed: ${imageUrl}`,
            error.stack,
          );
          return Promise.resolve(); // Ne pas bloquer la mise à jour
        }
      });
      await Promise.all(deletePromises);

      // Mettre à jour la liste des images à conserver
      const imagesToDeleteSet = new Set(imagesToDelete);
      keptImages = oldImages.filter((img) => !imagesToDeleteSet.has(img));
    }

    // 3. Gérer le téléchargement des nouvelles images
    const newUploadedUrls: string[] = [];
    if (files && files.length > 0) {
      const uploadPromises = files.map((file) =>
        this.s3Service.uploadFile(file),
      );
      const uploadResults = await Promise.all(uploadPromises);
      newUploadedUrls.push(...uploadResults.map((result) => result.url));
    }

    // 4. Préparer les données pour la mise à jour en base de données
    const finalImageUrls = [...keptImages, ...newUploadedUrls];

    // On exclut les propriétés `images` et `imagesToDelete` du DTO
    // pour les remplacer par notre liste d'images finale.
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { images, imagesToDelete: _imagesToDelete, ...dto } = updateAnnouncementDto;

    const announcementData = {
      ...dto,
      images: finalImageUrls,
    };

    try {
      // 5. Mettre à jour l'annonce dans la base de données
      const updatedAnnouncement: any = await this.announcementModel
        .findByIdAndUpdate(id, announcementData, { new: true })
        .populate([
          'user',
          'category', 'subcategory', 'shop', 'currency'
        ])
        .exec();

      if (!updatedAnnouncement) {
        throw new NotFoundException(`Announcement with ID ${id} not found`);
      }

      console.log('updated announcement:', updatedAnnouncement)

      await this._clearRelatedCaches(updatedAnnouncement);
      return updatedAnnouncement;
    } catch (error) {
      // Rollback : en cas d'échec, on supprime uniquement les nouvelles images qui viennent d'être uploadées
      if (newUploadedUrls.length > 0) {
        this.logger.error('Announcement update failed, rolling back S3 uploads of new images...');
        const deletePromises = newUploadedUrls.map((imageUrl) => {
          try {
            const url = new URL(imageUrl);
            const key = url.pathname.substring(1);
            return this.s3Service.deleteFile(key);
          } catch (e) {
            this.logger.error(`Failed to parse S3 URL for deletion: ${imageUrl}`, e.stack);
            return Promise.resolve();
          }
        });
        await Promise.all(deletePromises).catch(e => this.logger.error('Error during S3 rollback:', e.stack));
      }
      throw error;
    }
  }

  async remove(id: string): Promise<any> {
    const deletedAnnouncement: any = await this.announcementModel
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
          this.logger.error(`Invalid S3 URL or deletion failed: ${imageUrl}`, error.stack);
          return Promise.resolve(); // Ne pas bloquer la suppression de l'annonce
        }
      });
      await Promise.all(deletePromises);
    }

    await this._clearRelatedCaches(deletedAnnouncement);
    return deletedAnnouncement;
  }

  async toggleLike(id: string, userId: string): Promise<any> {
    const announcement: any = await this.announcementModel.findById(id);
    if (!announcement) {
      throw new NotFoundException(`Announcement with ID ${id} not found`);
    }

    const isLiked = announcement.likes.some(like => like.toString() === userId);

    const updateOperation = isLiked
      ? { $pull: { likes: userId } }
      : { $addToSet: { likes: userId } }; // $addToSet évite les doublons

    const updatedAnnouncement: any = await this.announcementModel
      .findByIdAndUpdate(id, updateOperation, { new: true })
      .populate([
        { path: 'user', select: this.userPopulationFields },
        'category', 'subcategory', 'shop', 'currency'
      ])
      .exec();

    // Invalider tous les caches associés
    await this._clearRelatedCaches(updatedAnnouncement);
    return updatedAnnouncement;
  }
}
