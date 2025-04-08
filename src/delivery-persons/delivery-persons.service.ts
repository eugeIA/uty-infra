/* eslint-disable prettier/prettier */
import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import {
  DeliveryPerson,
  DeliveryPersonDocument,
} from './schemas/delivery-person.schema';
import { CreateDeliveryPersonDto } from './dto/create-delivery-person.dto';

@Injectable()
export class DeliveryPersonsService {
  constructor(
    @InjectModel(DeliveryPerson.name)
    private deliveryPersonModel: Model<DeliveryPersonDocument>,
  ) {}

  async create(
    createDeliveryPersonDto: CreateDeliveryPersonDto,
  ): Promise<DeliveryPerson> {
    const deliveryPerson = new this.deliveryPersonModel(
      createDeliveryPersonDto,
    );
    return deliveryPerson.save();
  }

  async findAll(): Promise<DeliveryPerson[]> {
    return this.deliveryPersonModel.find().exec();
  }

  async findAvailable(): Promise<DeliveryPerson[]> {
    return this.deliveryPersonModel.find({ isAvailable: true }).exec();
  }

  async findOne(id: string): Promise<any> {
    const deliveryPerson = await this.deliveryPersonModel.findById(id).exec();
    if (!deliveryPerson) {
      throw new NotFoundException(`Delivery person ${id} not found`);
    }
    return deliveryPerson;
  }

  async updateAvailability(
    id: string,
    isAvailable: boolean,
  ): Promise<DeliveryPerson> {
    const deliveryPerson = await this.deliveryPersonModel
      .findByIdAndUpdate(id, { isAvailable }, { new: true })
      .exec();

    if (!deliveryPerson) {
      throw new NotFoundException(`Delivery person ${id} not found`);
    }
    return deliveryPerson;
  }

  async updateRating(id: string, rating: number): Promise<any> {
    const deliveryPerson = await this.deliveryPersonModel.findById(id).exec();
    if (!deliveryPerson) {
      throw new NotFoundException(`Delivery person ${id} not found`);
    }

    const newRating =
      (deliveryPerson.rating * deliveryPerson.totalDeliveries + rating) /
      (deliveryPerson.totalDeliveries + 1);
    
    await this.deliveryPersonModel
        .findByIdAndUpdate(
        id,
        {
            rating: newRating,
            totalDeliveries: deliveryPerson.totalDeliveries + 1,
        },
        { new: true },
        )
        .exec();

    // return delivery_person
  }
}
