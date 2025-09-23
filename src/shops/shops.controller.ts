/* eslint-disable prettier/prettier */
import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  UseGuards,
  Param,
  Delete,
  UseInterceptors,
  UploadedFiles,
} from '@nestjs/common';
import { ShopsService } from './shops.service';
import { CreateShopDto } from './dto/create-shop.dto';
import { JwtAuthGuard } from 'src/auth/guards/jwt-auth.guard';
import { UpdateShopDto } from './dto/update-shop.dto';
import { GetUser } from 'src/auth/decorators/get-user.decorator';
import { UserDocument } from 'src/users/schemas/users.schema';
import { FileFieldsInterceptor } from '@nestjs/platform-express';
import { Express } from 'express';

@Controller('shops')
export class ShopsController {
  constructor(private readonly shopsService: ShopsService) {}

  @UseGuards(JwtAuthGuard)
  @Post()
  @UseInterceptors(
    FileFieldsInterceptor([
      { name: 'logo', maxCount: 1 },
      { name: 'ownerIdCard', maxCount: 1 },
    ]),
  )
  create(
    @GetUser() user: UserDocument,
    @Body() createShopDto: CreateShopDto,
    @UploadedFiles()
    files: { logo?: Express.Multer.File[]; ownerIdCard?: Express.Multer.File[] },
  ) {
    console.log("files:", files)
    return this.shopsService.create(createShopDto, user, files);
  }

  @Get()
  findAll() {
    return this.shopsService.findAll();
  }

  @UseGuards(JwtAuthGuard)
  @Get('mine')
  findUserShop(@GetUser() user: any) {
    return this.shopsService.findShopByUserId(user._id);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.shopsService.findOne(id);
  }

  @UseGuards(JwtAuthGuard)
  @Patch(':id')
  @UseInterceptors(
    FileFieldsInterceptor([
      { name: 'logo', maxCount: 1 },
      { name: 'ownerIdCard', maxCount: 1 },
    ]),
  )
  update(
    @GetUser() user: UserDocument,
    @Param('id') id: string,
    @Body() updateShopDto: UpdateShopDto,
    @UploadedFiles()
    files: { logo?: Express.Multer.File[]; ownerIdCard?: Express.Multer.File[] },
  ) {
    return this.shopsService.update(id, updateShopDto, user, files);
  }

  @UseGuards(JwtAuthGuard)
  @Delete(':id')
  remove(@GetUser() user: UserDocument, @Param('id') id: string) {
    return this.shopsService.remove(id, user);
  }
}