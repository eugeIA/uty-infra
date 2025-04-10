/* eslint-disable prettier/prettier */
import { Test, TestingModule } from '@nestjs/testing';
import { AnnouncementsService } from './announcements.service';

describe('AnnouncementsService', () => {
  let service: AnnouncementsService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [AnnouncementsService],
    }).compile();

    service = module.get<AnnouncementsService>(AnnouncementsService);
  });

  describe('createAnnouncement', () => {
    it('should create a new announcement', async () => {
      const announcementData = {
        name: 'Test Announcement',
        description: 'Test content',
        user: '6598814ae82c4015279a788f',
        category: '6598814ae82c4015279a788f',
        currency: '65e1a875d8a998e93cdb9e1f',
        images:  [
          "https://res.cloudinary.com/disyacex9/image/upload/v1704495030/bdjfworfet5p19uu4lrz.jpg"
        ],
      };
      const result = await service.createAnnouncement(announcementData);
      expect(result).toBeDefined();
      expect(result.name).toBe(announcementData.name);
      expect(result.description).toBe(announcementData.description);
    });
  });

  describe('getAnnouncements', () => {
    it('should return all active announcements', async () => {
      const announcements = await service.getAnnouncements();
      expect(Array.isArray(announcements)).toBe(true);
    });

    it('should return announcements filtered by status', async () => {
      const status = 'ACTIVE';
      const announcements = await service.getAnnouncementsByStatus(status);
      announcements.forEach(announcement => {
        expect(announcement.status).toBe(status);
      });
    });
  });

  describe('updateAnnouncement', () => {
    it('should update an announcement', async () => {
      const announcement = await service.createAnnouncement({
        name: 'Test Announcement',
        description: 'Test content',
        user: '6598814ae82c4015279a788f',
        category: '6598814ae82c4015279a788f',
        currency: '65e1a875d8a998e93cdb9e1f',
        images:  [
          "https://res.cloudinary.com/disyacex9/image/upload/v1704495030/bdjfworfet5p19uu4lrz.jpg"
        ],
      });

      const updateData = {
        name: 'Updated Title',
        description: 'Updated content'
      };

      const result = await service.updateAnnouncement(announcement.id, updateData);
      expect(result.name).toBe(updateData.name);
      expect(result.description).toBe(updateData.description);
    });
  });

  describe('deleteAnnouncement', () => {
    it('should delete an announcement', async () => {
      const announcement = await service.createAnnouncement({
        name: 'Test Announcement',
        description: 'Test content',
        user: '6598814ae82c4015279a788f',
        category: '6598814ae82c4015279a788f',
        currency: '65e1a875d8a998e93cdb9e1f',
        images:  [
          "https://res.cloudinary.com/disyacex9/image/upload/v1704495030/bdjfworfet5p19uu4lrz.jpg"
        ],
      });

      const result = await service.deleteAnnouncement(announcement.id);
      expect(result).toBeTruthy();
    });
  });
});