/* eslint-disable prettier/prettier */
import { Test, TestingModule } from '@nestjs/testing';
import { AnnouncementsService } from './announcements.service';
import { getModelToken } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import {
  Announcement,
  AnnouncementDocument,
} from './schemas/announcement.schema';
import { S3Service } from '../aws/s3.service';
import { NotificationsService } from '../notifications/notifications.service';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { Cache } from 'cache-manager';
import { NotFoundException } from '@nestjs/common';

// Mock data
const mockUser = {
  _id: 'userId123',
  username: 'testuser',
  verified_phone: true,
};

const mockAnnouncement = {
  _id: 'announcementId123',
  name: 'Test Announcement',
  description: 'This is a test.',
  user: mockUser,
  images: ['http://s3.com/image1.jpg'],
  likes: [],
  populate: jest.fn().mockReturnThis(),
  save: jest.fn().mockResolvedValue({
    _id: 'announcementId123',
    name: 'Test Announcement',
    description: 'This is a test.',
    user: mockUser,
    images: ['http://s3.com/image1.jpg'],
    populate: jest.fn().mockResolvedValue({
      _id: 'announcementId123',
      name: 'Test Announcement',
      user: mockUser,
    }),
  }),
};

// Mock Mongoose Model
const mockAnnouncementModel = {
  new: jest.fn().mockImplementation((dto) => ({
    ...dto,
    save: jest.fn().mockResolvedValue({
      ...dto,
      _id: 'newAnnouncementId',
      populate: jest.fn().mockResolvedValue({
        ...dto,
        _id: 'newAnnouncementId',
        user: mockUser,
      }),
    }),
  })),
  find: jest.fn().mockReturnThis(),
  findOne: jest.fn().mockReturnThis(),
  findById: jest.fn().mockReturnThis(),
  findByIdAndUpdate: jest.fn().mockReturnThis(),
  findByIdAndDelete: jest.fn().mockReturnThis(),
  populate: jest.fn().mockReturnThis(),
  exec: jest.fn().mockResolvedValue([mockAnnouncement]),
  lean: jest.fn().mockReturnThis(),
};

// Mock Services
const mockS3Service = {
  uploadFile: jest
    .fn()
    .mockResolvedValue({ url: 'http://s3.com/new_image.jpg' }),
  deleteFile: jest.fn().mockResolvedValue(true),
};

const mockNotificationsService = {
  sendPushNotification: jest.fn(),
};

const mockEventEmitter = {
  emit: jest.fn(),
};

const mockCacheManager = {
  get: jest.fn().mockResolvedValue(null),
  set: jest.fn(),
  del: jest.fn(),
};

describe('AnnouncementsService', () => {
  let service: AnnouncementsService;
  let model: Model<AnnouncementDocument>;
  let s3Service: S3Service;
  let cacheManager: Cache;
  let eventEmitter: EventEmitter2;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AnnouncementsService,
        {
          provide: getModelToken(Announcement.name),
          useValue: mockAnnouncementModel,
        },
        {
          provide: S3Service,
          useValue: mockS3Service,
        },
        {
          provide: NotificationsService,
          useValue: mockNotificationsService,
        },
        {
          provide: EventEmitter2,
          useValue: mockEventEmitter,
        },
        {
          provide: CACHE_MANAGER,
          useValue: mockCacheManager,
        },
      ],
    }).compile();

    service = module.get<AnnouncementsService>(AnnouncementsService);
    model = module.get<Model<AnnouncementDocument>>(
      getModelToken(Announcement.name),
    );
    s3Service = module.get<S3Service>(S3Service);
    cacheManager = module.get<Cache>(CACHE_MANAGER);
    eventEmitter = module.get<EventEmitter2>(EventEmitter2);

    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    const createDto = {
      name: 'New Ad',
      description: 'New Desc',
      price: 100,
      category: 'categoryId123',
      subcategory: 'subcategoryId123',
      currency: 'currencyId123',
      shop: 'shopId123',
    };
    const files = [
      { originalname: 'test.jpg', buffer: Buffer.from('test') },
    ] as any;

    it('should create an announcement with images', async () => {
      const result = await service.create(createDto, mockUser, files);

      expect(s3Service.uploadFile).toHaveBeenCalledTimes(1);
      expect(mockAnnouncementModel.new).toHaveBeenCalledWith(
        expect.objectContaining({
          ...createDto,
          user: mockUser._id,
          images: ['http://s3.com/new_image.jpg'],
        }),
      );
      expect(mockNotificationsService.sendPushNotification).toHaveBeenCalled();
      expect(eventEmitter.emit).toHaveBeenCalledWith(
        'announcement.created',
        expect.any(Object),
      );
      expect(cacheManager.del).toHaveBeenCalledTimes(3); // all, specific announcement, user's list
      expect(result).toBeDefined();
      expect(result.name).toBe(createDto.name);
    });

    it('should create an announcement without images', async () => {
      await service.create(createDto, mockUser, []);
      expect(s3Service.uploadFile).not.toHaveBeenCalled();
      expect(mockAnnouncementModel.new).toHaveBeenCalledWith(
        expect.objectContaining({
          images: [],
        }),
      );
    });

    it('should rollback S3 upload on database error', async () => {
      const dbError = new Error('DB save failed');
      jest.spyOn(mockAnnouncementModel, 'new').mockImplementationOnce(
        () =>
          ({
            save: jest.fn().mockRejectedValue(dbError),
          } as any),
      );

      await expect(service.create(createDto, mockUser, files)).rejects.toThrow(
        dbError,
      );

      expect(s3Service.uploadFile).toHaveBeenCalledTimes(1);
      expect(s3Service.deleteFile).toHaveBeenCalledWith('new_image.jpg');
    });
  });

  describe('findAll', () => {
    it('should return announcements from cache if available', async () => {
      jest.spyOn(cacheManager, 'get').mockResolvedValueOnce([mockAnnouncement]);
      const result = await service.findAll();
      expect(cacheManager.get).toHaveBeenCalledWith('announcements:all');
      expect(mockAnnouncementModel.find).not.toHaveBeenCalled();
      expect(result).toEqual([mockAnnouncement]);
    });

    it('should fetch from DB if cache is empty and set cache', async () => {
      jest.spyOn(cacheManager, 'get').mockResolvedValueOnce(null);
      jest.spyOn(model, 'exec').mockResolvedValueOnce([mockAnnouncement]);

      const result = await service.findAll();

      expect(cacheManager.get).toHaveBeenCalledWith('announcements:all');
      expect(model.find).toHaveBeenCalled();
      expect(cacheManager.set).toHaveBeenCalledWith('announcements:all', [
        mockAnnouncement,
      ]);
      expect(result).toEqual([mockAnnouncement]);
    });
  });

  describe('findOne', () => {
    const id = 'announcementId123';
    it('should return a single announcement from cache', async () => {
      jest.spyOn(cacheManager, 'get').mockResolvedValueOnce(mockAnnouncement);
      const result = await service.findOne(id);
      expect(cacheManager.get).toHaveBeenCalledWith(`announcement:${id}`);
      expect(mockAnnouncementModel.findOne).not.toHaveBeenCalled();
      expect(result).toEqual(mockAnnouncement);
    });

    it('should fetch from DB if not in cache, set cache, and clear all_announcements cache', async () => {
      jest.spyOn(cacheManager, 'get').mockResolvedValueOnce(null);
      jest.spyOn(model, 'exec').mockResolvedValueOnce(mockAnnouncement);

      const result = await service.findOne(id);

      expect(cacheManager.get).toHaveBeenCalledWith(`announcement:${id}`);
      expect(model.findOne).toHaveBeenCalledWith({ _id: id });
      expect(cacheManager.set).toHaveBeenCalledWith(
        `announcement:${id}`,
        mockAnnouncement,
      );
      expect(cacheManager.del).toHaveBeenCalledWith('announcements:all');
      expect(result).toEqual(mockAnnouncement);
    });

    it('should throw NotFoundException if announcement not found', async () => {
      jest.spyOn(model, 'exec').mockResolvedValueOnce(null);
      await expect(service.findOne('nonexistent-id')).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('findMyAnnouncements', () => {
    const userId = 'userId123';
    const userAnnouncements = [{ ...mockAnnouncement, user: { _id: userId } }];

    it('should return user announcements from cache if available', async () => {
      jest.spyOn(cacheManager, 'get').mockResolvedValueOnce(userAnnouncements);
      const result = await service.findMyAnnouncements(userId);

      expect(cacheManager.get).toHaveBeenCalledWith(`announcements:user:${userId}`);
      expect(model.find).not.toHaveBeenCalled();
      expect(result).toEqual(userAnnouncements);
    });

    it('should fetch from DB if cache is empty, set cache, and return announcements', async () => {
      jest.spyOn(cacheManager, 'get').mockResolvedValueOnce(null);
      jest.spyOn(model, 'exec').mockResolvedValueOnce(userAnnouncements);

      const result = await service.findMyAnnouncements(userId);

      expect(cacheManager.get).toHaveBeenCalledWith(`announcements:user:${userId}`);
      expect(model.find).toHaveBeenCalledWith({ user: userId });
      expect(cacheManager.set).toHaveBeenCalledWith(
        `announcements:user:${userId}`,
        userAnnouncements,
      );
      expect(result).toEqual(userAnnouncements);
    });
  });

  describe('update', () => {
    const id = 'announcementId123';
    const updateDto = {
      name: 'Updated Name',
      description: 'Updated Desc',
      imagesToDelete: '[]',
    };
    const files = [
      { originalname: 'new.jpg', buffer: Buffer.from('new') },
    ] as any;

    beforeEach(() => {
      // Mock findById().lean() to return the existing announcement
      jest.spyOn(model, 'lean').mockResolvedValue(mockAnnouncement);
      // Mock findByIdAndUpdate to return the updated one
      jest.spyOn(model, 'exec').mockImplementation(async () => {
        return {
          ...mockAnnouncement,
          name: updateDto.name,
          description: updateDto.description,
        };
      });
    });

    it('should throw NotFoundException if announcement not found', async () => {
      jest.spyOn(model, 'lean').mockResolvedValue(null);
      await expect(
        service.update(id, updateDto, [], mockUser),
      ).rejects.toThrow(NotFoundException);
    });

    it('should update text fields, upload new images, and delete old ones', async () => {
      const dtoWithDeletions = {
        ...updateDto,
        imagesToDelete: JSON.stringify(['http://s3.com/image1.jpg']),
      };
      mockS3Service.uploadFile.mockResolvedValueOnce({
        url: 'http://s3.com/new_image.jpg',
      });

      const updatedData = {
        ...mockAnnouncement,
        name: dtoWithDeletions.name,
        images: ['http://s3.com/new_image.jpg'], // old one deleted, new one added
      };
      jest.spyOn(model, 'exec').mockResolvedValueOnce(updatedData);

      const result = await service.update(id, dtoWithDeletions, files, mockUser);

      expect(s3Service.deleteFile).toHaveBeenCalledWith('image1.jpg');
      expect(s3Service.uploadFile).toHaveBeenCalledWith(files[0]);
      expect(model.findByIdAndUpdate).toHaveBeenCalledWith(
        id,
        expect.objectContaining({
          name: dtoWithDeletions.name,
          images: ['http://s3.com/new_image.jpg'],
        }),
        { new: true },
      );
      expect(cacheManager.del).toHaveBeenCalledTimes(3); // all, specific, user's
      expect(result.name).toBe(dtoWithDeletions.name);
      expect(result.images).toEqual(['http://s3.com/new_image.jpg']);
    });

    it('should rollback S3 upload if database update fails', async () => {
      const dbError = new Error('DB update failed');
      jest.spyOn(model, 'exec').mockRejectedValueOnce(dbError);
      mockS3Service.uploadFile.mockResolvedValueOnce({
        url: 'http://s3.com/new_image_for_rollback.jpg',
      });

      await expect(
        service.update(id, updateDto, files, mockUser),
      ).rejects.toThrow(dbError);

      expect(s3Service.uploadFile).toHaveBeenCalledTimes(1);
      expect(s3Service.deleteFile).toHaveBeenCalledWith(
        'new_image_for_rollback.jpg',
      );
    });
  });

  describe('remove', () => {
    const id = 'announcementId123';

    it('should throw NotFoundException if announcement not found', async () => {
      jest.spyOn(model, 'exec').mockResolvedValueOnce(null);
      await expect(service.remove(id)).rejects.toThrow(NotFoundException);
    });

    it('should delete an announcement and its S3 images', async () => {
      jest.spyOn(model, 'exec').mockResolvedValueOnce(mockAnnouncement);

      const result = await service.remove(id);

      expect(model.findByIdAndDelete).toHaveBeenCalledWith(id);
      expect(s3Service.deleteFile).toHaveBeenCalledWith('image1.jpg');
      expect(cacheManager.del).toHaveBeenCalledTimes(3);
      expect(result).toEqual(mockAnnouncement);
    });
  });

  describe('toggleLike', () => {
    const id = 'announcementId123';
    const userId = 'likerId456';

    it('should add a like to an announcement', async () => {
      jest.spyOn(model, 'findById').mockResolvedValue(mockAnnouncement as any);
      const likedAnnouncement = { ...mockAnnouncement, likes: [userId] };
      jest.spyOn(model, 'exec').mockResolvedValueOnce(likedAnnouncement);

      const result = await service.toggleLike(id, userId);

      expect(model.findByIdAndUpdate).toHaveBeenCalledWith(
        id,
        { $addToSet: { likes: userId } },
        { new: true },
      );
      expect(result.likes).toContain(userId);
      expect(cacheManager.del).toHaveBeenCalledTimes(3);
    });
  });
});