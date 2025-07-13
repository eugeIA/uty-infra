/* eslint-disable prettier/prettier */
import { Injectable, Logger } from '@nestjs/common';
import { UsersService } from '../users/users.service';
import { FirebaseService } from '../firebase/firebase.service';
import { Message } from 'firebase-admin/messaging';

@Injectable()
export class NotificationsService {
  private readonly logger = new Logger(NotificationsService.name);

  constructor(
    private readonly usersService: UsersService,
    private readonly firebaseService: FirebaseService,
  ) {}

  async sendPushNotification(
    userId: string,
    title: string,
    body: string,
    data?: { [key: string]: string },
  ): Promise<void> {
    const user = await this.usersService.findById(userId);

    if (!user || !user.fcmToken) {
      this.logger.warn(
        `User ${userId} does not have an FCM token. Skipping notification.`,
      );
      return;
    }

    const message: Message = {
      token: user.fcmToken,
      notification: {
        title,
        body,
      },
      data: data || {},
      android: {
        priority: 'high',
      },
      apns: {
        payload: {
          aps: {
            sound: 'default',
          },
        },
      },
    };

    try {
      const response = await this.firebaseService.messaging.send(message);
      this.logger.log(
        `Successfully sent notification to user ${userId}: ${response}`,
      );
    } catch (error) {
      this.logger.error(
        `Error sending notification to user ${userId}:`,
        error,
      );
      // Optionnel : Nettoyer le jeton s'il est invalide
      if (error.code === 'messaging/registration-token-not-registered') {
        // await this.usersService.removeFcmToken(userId);
      }
    }
  }
}
