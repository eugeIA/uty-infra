/* eslint-disable prettier/prettier */
import { Controller, Post, Get, Delete, Body, Param, UseGuards, HttpCode, HttpStatus } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { GetUser } from '../auth/decorators/get-user.decorator';
import { UserDocument } from '../users/schemas/users.schema';
import { WebhooksService } from './webhooks.service';
import { CreateWebhookDto } from './dto/create-webhook.dto';

@UseGuards(JwtAuthGuard)
@Controller('webhooks')
export class WebhooksController {
  constructor(private readonly webhooksService: WebhooksService) {}

  @Post()
  create(@GetUser() user: any, @Body() createWebhookDto: CreateWebhookDto) {
    return this.webhooksService.create(user._id, createWebhookDto);
  }

  @Get()
  findAll(@GetUser() user: any) {
    return this.webhooksService.findByUser(user._id);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@GetUser() user: any, @Param('id') id: string) {
    return this.webhooksService.delete(id, user._id);
  }
}