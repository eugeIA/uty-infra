/* eslint-disable prettier/prettier */
import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  ForbiddenException,
} from '@nestjs/common';
import { CommentsService } from './comments.service';
import { CreateCommentDto } from './dto/create-comment.dto';
import { UpdateCommentDto } from './dto/update-comment.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { GetUser } from '../auth/decorators/get-user.decorator';
import { UserDocument } from '../users/schemas/users.schema';

@Controller()
export class CommentsController {
  constructor(private readonly commentsService: CommentsService) {}

  @UseGuards(JwtAuthGuard)
  @Post('announcements/:announcementId/comments')
  create(
    @Param('announcementId') announcementId: string,
    @Body() createCommentDto: CreateCommentDto,
    @GetUser() user: any,
  ) {
    return this.commentsService.create(
      announcementId,
      user._id.toString(),
      createCommentDto,
    );
  }

  @Get('announcements/:announcementId/comments')
  findAllForAnnouncement(@Param('announcementId') announcementId: string) {
    return this.commentsService.findAllForAnnouncement(announcementId);
  }

  @UseGuards(JwtAuthGuard)
  @Patch('comments/:id')
  update(@Param('id') id: string, @Body() updateCommentDto: UpdateCommentDto, @GetUser() user: any) {
    return this.commentsService.update(id, user._id.toString(), updateCommentDto);
  }

  @UseGuards(JwtAuthGuard)
  @Delete('comments/:id')
  remove(@Param('id') id: string, @GetUser() user: any) {
    return this.commentsService.remove(id, user._id.toString());
  }
}