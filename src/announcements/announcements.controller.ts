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
  UploadedFiles,
  UseInterceptors,
} from '@nestjs/common';
import { FilesInterceptor } from '@nestjs/platform-express';
import { AnnouncementsService } from './announcements.service';
import { CreateAnnouncementDto } from './dto/create-announcement.dto';
import { UpdateAnnouncementDto } from './dto/update-announcement.dto';
import { JwtAuthGuard } from 'src/auth/guards/jwt-auth.guard';
import { GetUser } from 'src/auth/decorators/get-user.decorator';
import { UserDocument } from 'src/users/schemas/users.schema';

@Controller('announcements')
export class AnnouncementsController {
  constructor(private readonly announcementsService: AnnouncementsService) {}

  @UseGuards(JwtAuthGuard)
  @Post()
  @UseInterceptors(FilesInterceptor('files'))
  create(
    @GetUser() user: UserDocument,
    @Body() createAnnouncementDto: CreateAnnouncementDto,
    @UploadedFiles() files: Array<Express.Multer.File>,
  ) {
    return this.announcementsService.create(createAnnouncementDto, user, files);
  }

  @Get()
  findAll() {
    return this.announcementsService.findAll();
  }

  @UseGuards(JwtAuthGuard)
  @Get('mine')
  findMyAnnouncements(@GetUser() user: UserDocument) {
    return this.announcementsService.findMyAnnouncements(user._id);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.announcementsService.findOne(id);
  }

  @UseGuards(JwtAuthGuard)
  @Patch(':id')
  @UseInterceptors(FilesInterceptor('files'))
  update(
    @GetUser() user: UserDocument,
    @Param('id') id: string,
    @Body() updateAnnouncementDto: any,
    @UploadedFiles() files: Array<Express.Multer.File>,
  ) {
    console.log('req body:', files, updateAnnouncementDto, user)
    return this.announcementsService.update(id, updateAnnouncementDto, files, user);
  }

  @UseGuards(JwtAuthGuard)
  @Delete(':id')
  remove(@GetUser() user: UserDocument, @Param('id') id: string) {
    return this.announcementsService.remove(id);
  }

  @UseGuards(JwtAuthGuard)
  @Patch(':id/like')
  toggleLike(@GetUser() user: UserDocument, @Param('id') id: string) {
    return this.announcementsService.toggleLike(id, user.id);
  }
}