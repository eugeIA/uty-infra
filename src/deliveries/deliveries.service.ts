import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Delivery, DeliveryDocument } from './schemas/delivery.schema';

@Injectable()
export class DeliveriesService {
  constructor(
    @InjectModel(Delivery.name) private deliveryModel: Model<DeliveryDocument>,
  ) {}

  async findAllOngoing(): Promise<Delivery[]> {
    return this.deliveryModel
      .find({
        status: { $nin: ['delivered', 'failed'] },
      })
      .populate({
        path: 'orderId',
        populate: { path: 'userId', select: 'username email phone' },
      })
      .populate({ path: 'deliveryPersonId', populate: { path: 'userId', select: 'username email phone' } })
      .exec();
  }
}