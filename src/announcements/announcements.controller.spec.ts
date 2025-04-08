/* eslint-disable prettier/prettier */
import { Test, TestingModule } from '@nestjs/testing';
import { AnnouncementsController } from './announcements.controller';
import { AnnouncementsService } from './announcements.service';

describe('AnnouncementsController', () => {
  let controller: AnnouncementsController;
  let service: AnnouncementsService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [AnnouncementsController],
      providers: [
        {
          provide: AnnouncementsService,
          useValue: {
            createAnnouncement: jest.fn(),
            getAnnouncements: jest.fn(),
            getAnnouncementsByStatus: jest.fn(),
            updateAnnouncement: jest.fn(),
            deleteAnnouncement: jest.fn(),
          },
        },
      ],
    }).compile();

    controller = module.get<AnnouncementsController>(AnnouncementsController);
    service = module.get<AnnouncementsService>(AnnouncementsService);
  });

  describe('createAnnouncement', () => {
    it('should create an announcement', async () => {
      const announcementDto = {
        title: 'Test Announcement',
        content: 'Test content',
        startDate: new Date(),
        endDate: new Date(Date.now() + 86400000),
        status: 'ACTIVE',
      };

      jest.spyOn(service, 'createAnnouncement').mockResolvedValue({
        id: '1',
        ...announcementDto,
        createdAt: new Date(),
      });

      const result = await controller.createAnnouncement(announcementDto);
      expect(result).toBeDefined();
      expect(service.createAnnouncement).toHaveBeenCalledWith(announcementDto);
    });
  });

  describe('getAnnouncements', () => {
    it('should return all announcements', async () => {
      const mockAnnouncements = [
        {
          id: '1',
          title: 'Test',
          content: 'Content',
          status: 'ACTIVE',
          startDate: new Date(),
          endDate: new Date(Date.now() + 86400000),
          createdAt: new Date(),
        },
      ];

      jest
        .spyOn(service, 'getAnnouncements')
        .mockResolvedValue(mockAnnouncements);

      const result = await controller.getAnnouncements();
      expect(result).toEqual(mockAnnouncements);
    });

    it('should return announcements by status', async () => {
      const status = 'ACTIVE';
      const mockAnnouncements = [
        {
          id: '1',
          title: 'Test',
          content: 'Content',
          status,
          startDate: new Date(),
          endDate: new Date(Date.now() + 86400000),
          createdAt: new Date(),
        },
      ];

      jest
        .spyOn(service, 'getAnnouncementsByStatus')
        .mockResolvedValue(mockAnnouncements);

      const result = await controller.getAnnouncementsByStatus(status);
      expect(result).toEqual(mockAnnouncements);
      expect(service.getAnnouncementsByStatus).toHaveBeenCalledWith(status);
    });
  });

  describe('updateAnnouncement', () => {
    it('should update announcement', async () => {
      const id = '1';
      const updateDto = {
        title: 'Updated Title',
        content: 'Updated content',
      };

      const mockUpdatedAnnouncement = {
        id,
        ...updateDto,
        status: 'ACTIVE',
        startDate: new Date(),
        endDate: new Date(Date.now() + 86400000),
        createdAt: new Date(),
      };

      jest
        .spyOn(service, 'updateAnnouncement')
        .mockResolvedValue(mockUpdatedAnnouncement);

      const result = await controller.updateAnnouncement(id, updateDto);
      expect(result).toEqual(mockUpdatedAnnouncement);
      expect(service.updateAnnouncement).toHaveBeenCalledWith(id, updateDto);
    });
  });

  describe('deleteAnnouncement', () => {
    it('should delete announcement', async () => {
      const id = '1';

      jest.spyOn(service, 'deleteAnnouncement').mockResolvedValue(true);

      const result = await controller.deleteAnnouncement(id);
      expect(result).toBeTruthy();
      expect(service.deleteAnnouncement).toHaveBeenCalledWith(id);
    });
  });
});
