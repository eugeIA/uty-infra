/* eslint-disable prettier/prettier */
import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { AnnouncementsController } from './announcements.controller';
import { AnnouncementsService } from './announcements.service';
import {
  Announcement,
  AnnouncementSchema,
} from './schemas/announcement.schema';
import { CacheModule } from '@nestjs/cache-manager'; // Corrected import
import { AuthModule } from '../auth/auth.module';
import { NotificationsModule } from '../notifications/notifications.module';


@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Announcement.name, schema: AnnouncementSchema },
    ]),
    CacheModule.register(),
    AuthModule,
    NotificationsModule,
  ],
  controllers: [AnnouncementsController],
  providers: [AnnouncementsService],
  exports: [AnnouncementsService],
})
export class AnnouncementsModule {}
