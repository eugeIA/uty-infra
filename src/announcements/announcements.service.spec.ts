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
        title: 'Test Announcement',
        content: 'Test content',
        startDate: new Date(),
        endDate: new Date(Date.now() + 86400000), // tomorrow
        status: 'ACTIVE'
      };
      const result = await service.createAnnouncement(announcementData);
      expect(result).toBeDefined();
      expect(result.title).toBe(announcementData.title);
      expect(result.content).toBe(announcementData.content);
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
        title: 'Original Title',
        content: 'Original content',
        startDate: new Date(),
        endDate: new Date(Date.now() + 86400000),
        status: 'ACTIVE'
      });

      const updateData = {
        title: 'Updated Title',
        content: 'Updated content'
      };

      const result = await service.updateAnnouncement(announcement.id, updateData);
      expect(result.title).toBe(updateData.title);
      expect(result.content).toBe(updateData.content);
    });
  });

  describe('deleteAnnouncement', () => {
    it('should delete an announcement', async () => {
      const announcement = await service.createAnnouncement({
        title: 'To Delete',
        content: 'Will be deleted',
        startDate: new Date(),
        endDate: new Date(Date.now() + 86400000),
        status: 'ACTIVE'
      });

      const result = await service.deleteAnnouncement(announcement.id);
      expect(result).toBeTruthy();
    });
  });
});