/* eslint-disable prettier/prettier */
import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { HttpModule } from '@nestjs/axios';
import { WebhooksController } from './webhooks.controller';
import { WebhooksService } from './webhooks.service';
import { Webhook, WebhookSchema } from './schemas/webhook.schema';
import { WebhookListener } from './webhook.listener';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Webhook.name, schema: WebhookSchema }]),
    HttpModule,
  ],
  controllers: [WebhooksController],
  providers: [WebhooksService, WebhookListener],
  exports: [WebhooksService],
})
export class WebhooksModule {}