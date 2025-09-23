/* eslint-disable prettier/prettier */
import {
  Controller,
  Post,
  Body,
  Param,
  UseGuards,
  Patch,
  Delete,
  Get,
} from '@nestjs/common';
import { CommentsService } from './comments.service';
import { CreateCommentDto } from './dto/create-comment.dto';
import { UpdateCommentDto } from './dto/update-comment.dto';
import { JwtAuthGuard } from 'src/auth/guards/jwt-auth.guard';
import { GetUser } from 'src/auth/decorators/get-user.decorator';
import { UserDocument } from 'src/users/schemas/users.schema';

@Controller('comments')
export class CommentsController {
  constructor(private readonly commentsService: CommentsService) {}

  @UseGuards(JwtAuthGuard)
  @Post(':announcementId')
  create(
    @GetUser() user: UserDocument,
    @Param('announcementId') announcementId: string,
    @Body() createCommentDto: CreateCommentDto,
  ) {
    return this.commentsService.create(announcementId, user.id, createCommentDto);
  }

  @Get('announcement/:announcementId')
  findAllForAnnouncement(@Param('announcementId') announcementId: string) {
    return this.commentsService.findAllForAnnouncement(announcementId);
  }

  @UseGuards(JwtAuthGuard)
  @Patch(':id')
  update(
    @GetUser() user: UserDocument,
    @Param('id') id: string,
    @Body() updateCommentDto: UpdateCommentDto,
  ) {
    return this.commentsService.update(id, user.id, updateCommentDto);
  }

  @UseGuards(JwtAuthGuard)
  @Delete(':id')
  remove(@GetUser() user: UserDocument, @Param('id') id: string) {
    return this.commentsService.remove(id, user.id);
  }
}