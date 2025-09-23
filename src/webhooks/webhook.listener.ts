/* eslint-disable prettier/prettier */
import { Injectable, Logger } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Webhook, WebhookDocument } from './schemas/webhook.schema';
import { WebhooksService } from './webhooks.service';

@Injectable()
export class WebhookListener {
  private readonly logger = new Logger(WebhookListener.name);

  constructor(
    @InjectModel(Webhook.name) private webhookModel: Model<WebhookDocument>,
    private webhooksService: WebhooksService,
  ) {}

  @OnEvent('**') // Écoute tous les événements
  async handleAllEvents(payload: any, eventName: string) {
    this.logger.log(`Événement reçu : ${eventName}`);

    // Trouve les webhooks qui sont abonnés à cet événement spécifique ou à tous les événements
    const webhooks = await this.webhookModel.find({
      $or: [{ events: eventName }, { events: { $size: 0 } }],
    });

    webhooks.forEach(webhook => this.webhooksService.sendWebhook(webhook, eventName, payload));
  }
}