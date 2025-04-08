import { Injectable } from '@nestjs/common';

export interface NotificationDto {
  id?: string;
  userId: string;
  message: string;
  type: 'INFO' | 'WARNING' | 'ERROR';
  read?: boolean;
  createdAt?: Date;
}

@Injectable()
export class NotificationsService {
  private notifications: NotificationDto[] = [];

  async createNotification(data: NotificationDto): Promise<NotificationDto> {
    const notification = {
      ...data,
      id: Math.random().toString(36).substr(2, 9),
      read: false,
      createdAt: new Date(),
    };
    this.notifications.push(notification);
    return notification;
  }

  async getNotifications(userId: string): Promise<NotificationDto[]> {
    return this.notifications.filter(notif => notif.userId === userId);
  }

  async markAsRead(notificationId: string): Promise<NotificationDto> {
    const notification = this.notifications.find(n => n.id === notificationId);
    if (notification) {
      notification.read = true;
    }
    return notification;
  }

  async deleteNotification(notificationId: string): Promise<boolean> {
    const index = this.notifications.findIndex(n => n.id === notificationId);
    if (index > -1) {
      this.notifications.splice(index, 1);
      return true;
    }
    return false;
  }
}
