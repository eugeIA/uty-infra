/* eslint-disable prettier/prettier */
import { Inject, Injectable, NotFoundException } from '@nestjs/common';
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
    user: any,
    files?: Array<Express.Multer.File>,
  ): Promise<any> {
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
        user: user._id,
        images: imageUrls, // Remplacer/définir les images avec celles qui ont été uploadées
      };

      const createdAnnouncement = new this.announcementModel(announcementData);
      const saved: any = await createdAnnouncement.save();
      const populatedAnnouncement = await saved.populate(['user', 'category', 'subcategory', 'brand', 'type', 'shop']);
      await this._updateCachedListOnCreate(populatedAnnouncement);

      // Envoyer une notification à l'utilisateur qui a créé l'annonce
      if (populatedAnnouncement.user) {
        const userId = populatedAnnouncement.user._id.toString();
        this.notificationsService.sendPushNotification(
          userId,
          'Annonce créée !',
          `Votre annonce "${populatedAnnouncement.name}" a été créée avec succès.`,
        );
        await this.cacheManager.del(
          `${this.ANNOUNCEMENTS_BY_USER_KEY_PREFIX}${userId}`,
        );
      }

      this.eventEmitter.emit('announcement.created', {
        announcementId: saved._id.toString(),
        userId: populatedAnnouncement.user._id.toString(),
        name: populatedAnnouncement.name,
      });
      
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

    console.log(`Serving announcement ${id} from DB and incrementing view count`);
    // Incrémente atomiquement le compteur de vues et récupère le document mis à jour
    const announcement = await this.announcementModel
      .findByIdAndUpdate(id, { $inc: { views: 1 } }, { new: true })
      .populate('user')
      .populate('category')
      .populate('subcategory')
      .populate('brand')
      .populate('type')
      .populate('shop')
      .populate('comments')
      .exec();

    if (!announcement) {
      throw new NotFoundException(`Announcement with ID ${id} not found`);
    }

    // Le document a maintenant le compteur de vues à jour
    await this.cacheManager.set(cacheKey, announcement);

    // Mettre à jour les listes en cache car le nombre de vues a changé
    await this._updateCachedListOnUpdate(announcement);

    return announcement;
  }

  async findMyAnnouncements(userId: any): Promise<Announcement[]> {
    const userIdString = userId.toString();
    const cacheKey = `${this.ANNOUNCEMENTS_BY_USER_KEY_PREFIX}${userIdString}`;

    const cachedData = await this.cacheManager.get<Announcement[]>(cacheKey);
    if (cachedData) {
      console.log(`Serving announcements for user ${userIdString} from CACHE`);
      return cachedData;
    }

    console.log(`Serving announcements for user ${userIdString} from DB`);
    const announcements = await this.announcementModel
      .find({ user: userId })
      .populate('user')
      .populate('category')
      .populate('subcategory')
      .populate('brand')
      .populate('type')
      .populate('shop')
      .exec();

    await this.cacheManager.set(cacheKey, announcements);
    return announcements;
  }

  async update(
    id: string,
    updateAnnouncementDto: UpdateAnnouncementDto,
    files?: Array<Express.Multer.File>,
    user?: any,
  ): Promise<any> {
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

     // 4. Gérer le téléchargement des nouvelles images
     const imageUrls: string[] = updateAnnouncementDto.images || []; // Conserver les images existantes
     if (files && files.length > 0) {
       const uploadPromises = files.map((file) =>
         this.s3Service.uploadFile(file),
       );
       const uploadResults = await Promise.all(uploadPromises);
       imageUrls.push(...uploadResults.map((result) => result.url));
     }

    const announcementData = {
      ...updateAnnouncementDto,
      images: imageUrls,
    };

    try {
      // 5. Mettre à jour l'annonce dans la base de données
      const updatedAnnouncement: any = await this.announcementModel
        .findByIdAndUpdate(id, announcementData, { new: true }) // Utiliser announcementData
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

     // 6. Mettre à jour le cache
     await this._updateCachedListOnUpdate(updatedAnnouncement);
     await this.cacheManager.set(
       `${this.ANNOUNCEMENT_KEY_PREFIX}${id}`,
       updatedAnnouncement,
     );

     if (updatedAnnouncement.user) {
       const userId = updatedAnnouncement.user._id.toString();
       await this.cacheManager.del(`${this.ANNOUNCEMENTS_BY_USER_KEY_PREFIX}${userId}`);
     }
     return updatedAnnouncement;
   } catch (error) {
     // Rollback si la mise à jour échoue après l'upload
     if (files && files.length > 0) {
       console.error('Announcement update failed, rolling back S3 uploads...');
       const deletePromises = imageUrls.map((imageUrl) => {
         try {
           const url = new URL(imageUrl);
           const key = url.pathname.substring(1);
           return this.s3Service.deleteFile(key);
         } catch (e) {
           console.error(`Failed to parse S3 URL for deletion: ${imageUrl}`, e);
           return Promise.resolve();
         }
       });
       await Promise.all(deletePromises).catch(e => console.error('Error during S3 rollback:', e));
     }
     throw error;
   }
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

    if (deletedAnnouncement.user) {
      const userId = deletedAnnouncement.user.toString();
      await this.cacheManager.del(`${this.ANNOUNCEMENTS_BY_USER_KEY_PREFIX}${userId}`);
    }

    await this._updateCachedListOnDelete(id);
    await this.cacheManager.del(`${this.ANNOUNCEMENT_KEY_PREFIX}${id}`);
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
      .populate('user')
      .populate('category')
      .populate('subcategory')
      .populate('brand')
      .populate('type')
      .populate('shop')
      .exec();

    // Mettre à jour les caches
    await this.cacheManager.set(`${this.ANNOUNCEMENT_KEY_PREFIX}${id}`, updatedAnnouncement);
    await this._updateCachedListOnUpdate(updatedAnnouncement);
    if (updatedAnnouncement.user) {
      const ownerId = updatedAnnouncement.user._id.toString();
      await this.cacheManager.del(`${this.ANNOUNCEMENTS_BY_USER_KEY_PREFIX}${ownerId}`);
    }

    return updatedAnnouncement;
  }
}
