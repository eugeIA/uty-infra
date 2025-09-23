/* eslint-disable prettier/prettier */
import { Test, TestingModule } from '@nestjs/testing';
import { NotificationsService } from './notifications.service';

describe('NotificationsService', () => {
  let service: NotificationsService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [NotificationsService],
    }).compile();

    service = module.get<NotificationsService>(NotificationsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('createNotification', () => {
    it('should create a new notification', async () => {
      const notificationData = {
        userId: '123',
        message: 'Test notification',
        type: 'INFO'
      };
      const result = await service.createNotification(notificationData);
      expect(result).toBeDefined();
      expect(result.userId).toBe(notificationData.userId);
      expect(result.message).toBe(notificationData.message);
    });
  });

  describe('getNotifications', () => {
    it('should return notifications for a specific user', async () => {
      const userId = '123';
      const notifications = await service.getNotifications(userId);
      expect(Array.isArray(notifications)).toBe(true);
    });
  });

  describe('markAsRead', () => {
    it('should mark a notification as read', async () => {
      const notificationId = '456';
      const result = await service.markAsRead(notificationId);
      expect(result).toBeDefined();
      expect(result.read).toBe(true);
    });
  });

  describe('deleteNotification', () => {
    it('should delete a notification', async () => {
      const notificationId = '456';
      const result = await service.deleteNotification(notificationId);
      expect(result).toBeTruthy();
    });
  });
});
