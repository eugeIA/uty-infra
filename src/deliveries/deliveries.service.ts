/* eslint-disable prettier/prettier */
import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Delivery, DeliveryDocument } from './schemas/delivery.schema';
import { CreateDeliveryDto } from './dto/create-delivery.dto';

@Injectable()
export class DeliveriesService {
  constructor(
    @InjectModel(Delivery.name)
    private deliveryModel: Model<DeliveryDocument>,
  ) {}

  async create(createDeliveryDto: CreateDeliveryDto): Promise<Delivery> {
    const delivery = new this.deliveryModel({
      ...createDeliveryDto,
      orderId: new Types.ObjectId(createDeliveryDto.orderId),
      deliveryPersonId: new Types.ObjectId(createDeliveryDto.deliveryPersonId),
    });
    return delivery.save();
  }

  async findAll(): Promise<Delivery[]> {
    return this.deliveryModel
      .find()
      .populate('orderId')
      .populate('deliveryPersonId')
      .exec();
  }

  async findOne(id: string): Promise<Delivery> {
    const delivery = await this.deliveryModel
      .findById(id)
      .populate('orderId')
      .populate('deliveryPersonId')
      .exec();

    if (!delivery) {
      throw new NotFoundException(`Delivery ${id} not found`);
    }
    return delivery;
  }

  async updateStatus(id: string, status: string): Promise<Delivery> {
    const delivery = await this.deliveryModel
      .findByIdAndUpdate(
        id,
        { 
          status,
          ...(status === 'delivered' ? { deliveredAt: new Date() } : {})
        },
        { new: true }
      )
      .exec();

    if (!delivery) {
      throw new NotFoundException(`Delivery ${id} not found`);
    }
    return delivery;
  }

  async updateRating(id: string, rating: number): Promise<Delivery> {
    const delivery = await this.deliveryModel
      .findByIdAndUpdate(
        id,
        { rating },
        { new: true }
      )
      .exec();

    if (!delivery) {
      throw new NotFoundException(`Delivery ${id} not found`);
    }
    return delivery;
  }

  async findByDeliveryPerson(deliveryPersonId: string): Promise<Delivery[]> {
    return this.deliveryModel
      .find({ deliveryPersonId: new Types.ObjectId(deliveryPersonId) })
      .populate('orderId')
      .exec();
  }
}