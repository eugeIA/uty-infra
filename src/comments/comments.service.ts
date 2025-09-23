/* eslint-disable prettier/prettier */
import {
  Inject,
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Cache } from 'cache-manager';
import { Comment, CommentDocument } from './schemas/comment.schema';
import {
  Announcement,
  AnnouncementDocument,
} from '../announcements/schemas/announcement.schema';
import { CreateCommentDto } from './dto/create-comment.dto';
import { UpdateCommentDto } from './dto/update-comment.dto';

@Injectable()
export class CommentsService {
  constructor(
    @InjectModel(Comment.name) private commentModel: Model<CommentDocument>,
    @InjectModel(Announcement.name)
    private announcementModel: Model<AnnouncementDocument>,
    @Inject('CACHE_MANAGER') private cacheManager: Cache,
  ) {}

  private readonly ANNOUNCEMENT_KEY_PREFIX = 'announcement:';
  private readonly ANNOUNCEMENTS_ALL_KEY = 'announcements:all';
  private readonly ANNOUNCEMENTS_BY_USER_KEY_PREFIX = 'announcements:user:';

  async create(
    announcementId: string,
    userId: string,
    createCommentDto: CreateCommentDto,
  ): Promise<Comment> {
    const announcement = await this.announcementModel.findById(announcementId);
    if (!announcement) {
      throw new NotFoundException(
        `Announcement with ID ${announcementId} not found`,
      );
    }

    const newComment: any = new this.commentModel({
      ...createCommentDto,
      user: userId,
      announcement: announcementId,
    });
    await newComment.save();

    announcement.comments.push(newComment._id);
    const updatedAnnouncement = await announcement.save();

    await this.invalidateAnnouncementCaches(updatedAnnouncement);

    return newComment.populate({ path: 'user', select: 'username image' });
  }

  async findAllForAnnouncement(announcementId: string): Promise<Comment[]> {
    const announcementExists = await this.announcementModel.exists({
      _id: announcementId,
    });
    if (!announcementExists) {
      throw new NotFoundException(
        `Announcement with ID ${announcementId} not found`,
      );
    }
    return this.commentModel
      .find({ announcement: announcementId })
      .populate('user', 'username image')
      .exec();
  }

  async update(id: string, userId: string, updateCommentDto: UpdateCommentDto): Promise<any> {
    const comment = await this.commentModel.findById(id);
    if (!comment) {
      throw new NotFoundException(`Comment with ID ${id} not found`);
    }
    if (comment.user.toString() !== userId) {
      throw new ForbiddenException('You can only update your own comments.');
    }

    const updatedComment: any = await this.commentModel.findByIdAndUpdate(id, updateCommentDto, { new: true });
    const announcement = await this.announcementModel.findById(updatedComment.announcement);
    if (announcement) {
      await this.invalidateAnnouncementCaches(announcement);
    }
    return updatedComment;
  }

  async remove(id: string, userId: string): Promise<{ deleted: boolean }> {
    const comment = await this.commentModel.findById(id);
    if (!comment) {
      throw new NotFoundException(`Comment with ID ${id} not found`);
    }
    if (comment.user.toString() !== userId) {
      throw new ForbiddenException('You can only delete your own comments.');
    }

    await comment.deleteOne();

    const announcement = await this.announcementModel.findByIdAndUpdate(
      comment.announcement,
      { $pull: { comments: comment._id } },
      { new: true },
    );

    if (announcement) {
      await this.invalidateAnnouncementCaches(announcement);
    }

    return { deleted: true };
  }

  private async invalidateAnnouncementCaches(announcement: AnnouncementDocument) {
    await this.cacheManager.del(`${this.ANNOUNCEMENT_KEY_PREFIX}${announcement._id}`);
    if (announcement.user) {
      const ownerId = (announcement.user as any)._id.toString();
      await this.cacheManager.del(`${this.ANNOUNCEMENTS_BY_USER_KEY_PREFIX}${ownerId}`);
    }
    await this.cacheManager.del(this.ANNOUNCEMENTS_ALL_KEY);
  }
}