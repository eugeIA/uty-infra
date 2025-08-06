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
} from '@nestjs/common';
import { ShopsService } from './shops.service';
import { CreateShopDto } from './dto/create-shop.dto';
import { JwtAuthGuard } from 'src/auth/guards/jwt-auth.guard';
import { UpdateShopDto } from './dto/update-shop.dto';
import { GetUser } from 'src/auth/decorators/get-user.decorator';
import { UserDocument } from 'src/users/schemas/users.schema';

@Controller('shops')
export class ShopsController {
  constructor(private readonly shopsService: ShopsService) {}

  @UseGuards(JwtAuthGuard)
  @Post()
  create(@GetUser() user: UserDocument, @Body() createShopDto: CreateShopDto) {
    return this.shopsService.create(createShopDto, user);
  }

  @Get()
  findAll() {
    return this.shopsService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.shopsService.findOne(id);
  }

  @UseGuards(JwtAuthGuard)
  @Get('mine')
  findUserShop(@GetUser() user: UserDocument) {
    return this.shopsService.findShopByUserId(user.id);
  }

  @UseGuards(JwtAuthGuard)
  @Patch(':id')
  update(
    @GetUser() user: UserDocument,
    @Param('id') id: string,
    @Body() updateShopDto: UpdateShopDto,
  ) {
    return this.shopsService.update(id, updateShopDto, user);
  }

  @UseGuards(JwtAuthGuard)
  @Delete(':id')
  remove(@GetUser() user: UserDocument, @Param('id') id: string) {
    return this.shopsService.remove(id, user);
  }
}