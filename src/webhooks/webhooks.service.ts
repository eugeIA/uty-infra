/* eslint-disable prettier/prettier */
import { HttpService } from '@nestjs/axios';
import { Injectable, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { firstValueFrom } from 'rxjs';
import * as crypto from 'crypto';
import { Webhook, WebhookDocument } from './schemas/webhook.schema';
import { CreateWebhookDto } from './dto/create-webhook.dto';

@Injectable()
export class WebhooksService {
  private readonly logger = new Logger(WebhooksService.name);

  constructor(
    @InjectModel(Webhook.name) private webhookModel: Model<WebhookDocument>,
    private readonly httpService: HttpService,
  ) {}

  async create(userId: string, createWebhookDto: CreateWebhookDto): Promise<Webhook> {
    const secret = crypto.randomBytes(32).toString('hex');
    const webhook = new this.webhookModel({
      ...createWebhookDto,
      user: userId,
      secret,
    });
    return webhook.save();
  }

  async findByUser(userId: string): Promise<Webhook[]> {
    return this.webhookModel.find({ user: userId }).select('-secret').exec();
  }

  async delete(id: string, userId: string): Promise<void> {
    await this.webhookModel.findOneAndDelete({ _id: id, user: userId }).exec();
  }

  async sendWebhook(webhook: WebhookDocument, eventName: string, payload: any): Promise<void> {
    const body = JSON.stringify({
      event: eventName,
      timestamp: new Date().toISOString(),
      payload,
    });

    const signature = crypto
      .createHmac('sha256', webhook.secret)
      .update(body)
      .digest('hex');

    this.logger.log(`Sending webhook for event ${eventName} to ${webhook.url}`);

    try {
      await firstValueFrom(
        this.httpService.post(webhook.url, body, {
          headers: {
            'Content-Type': 'application/json',
            'X-Uty-Signature': `sha256=${signature}`,
          },
          timeout: 5000, // 5 secondes de timeout
        }),
      );
      this.logger.log(`Webhook for event ${eventName} sent successfully to ${webhook.url}`);
    } catch (error) {
      this.logger.error(
        `Failed to send webhook for event ${eventName} to ${webhook.url}`,
        error.stack,
      );
      // Ici, vous pourriez ajouter une logique de nouvelle tentative (retry) avec une file d'attente (queue)
    }
  }
}