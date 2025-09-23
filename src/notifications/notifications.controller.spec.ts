import { Test, TestingModule } from '@nestjs/testing';
import { NotificationsController } from './notifications.controller';
import { NotificationsService } from './notifications.service';

describe('NotificationsController', () => {
  let controller: NotificationsController;
  let service: NotificationsService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [NotificationsController],
      providers: [
        {
          provide: NotificationsService,
          useValue: {
            createNotification: jest.fn(),
            getNotifications: jest.fn(),
            markAsRead: jest.fn(),
            deleteNotification: jest.fn()
          }
        }
      ],
    }).compile();

    controller = module.get<NotificationsController>(NotificationsController);
    service = module.get<NotificationsService>(NotificationsService);
  });

  describe('createNotification', () => {
    it('should create a notification', async () => {
      const notificationDto = {
        userId: '123',
        message: 'Test notification',
        type: 'INFO'
      };
      
      jest.spyOn(service, 'createNotification').mockResolvedValue({
        id: '1',
        ...notificationDto,
        createdAt: new Date(),
        read: false
      });

      const result = await controller.createNotification(notificationDto);
      expect(result).toBeDefined();
      expect(service.createNotification).toHaveBeenCalledWith(notificationDto);
    });
  });

  describe('getNotifications', () => {
    it('should return notifications for user', async () => {
      const userId = '123';
      const mockNotifications = [
        {
          id: '1',
          userId,
          message: 'Test',
          type: 'INFO',
          createdAt: new Date(),
          read: false
        }
      ];

      jest.spyOn(service, 'getNotifications').mockResolvedValue(mockNotifications);

      const result = await controller.getNotifications(userId);
      expect(result).toEqual(mockNotifications);
      expect(service.getNotifications).toHaveBeenCalledWith(userId);
    });
  });

  describe('markAsRead', () => {
    it('should mark notification as read', async () => {
      const notificationId = '1';
      const mockNotification = {
        id: notificationId,
        userId: '123',
        message: 'Test',
        type: 'INFO',
        createdAt: new Date(),
        read: true
      };

      jest.spyOn(service, 'markAsRead').mockResolvedValue(mockNotification);

      const result = await controller.markAsRead(notificationId);
      expect(result).toEqual(mockNotification);
      expect(service.markAsRead).toHaveBeenCalledWith(notificationId);
    });
  });

  describe('deleteNotification', () => {
    it('should delete notification', async () => {
      const notificationId = '1';
      
      jest.spyOn(service, 'deleteNotification').mockResolvedValue(true);

      const result = await controller.deleteNotification(notificationId);
      expect(result).toBeTruthy();
      expect(service.deleteNotification).toHaveBeenCalledWith(notificationId);
    });
  });
});
