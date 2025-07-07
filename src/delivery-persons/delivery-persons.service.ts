import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { DeliveryPerson, DeliveryPersonDocument } from './schemas/delivery-person.schema';
import { CreateDeliveryPersonDto } from './dto/create-delivery-person.dto';

@Injectable()
export class DeliveryPersonsService {
  constructor(
    @InjectModel(DeliveryPerson.name)
    private deliveryPersonModel: Model<DeliveryPersonDocument>,
  ) {}

  async create(createDto: CreateDeliveryPersonDto): Promise<DeliveryPerson> {
    const deliveryPerson = new this.deliveryPersonModel(createDto);
    return deliveryPerson.save();
  }

  async findAll(): Promise<DeliveryPerson[]> {
    return this.deliveryPersonModel.find().populate('userId', 'username image').exec();
  }

  async findAvailable(): Promise<DeliveryPerson[]> {
    return this.deliveryPersonModel.find({ isAvailable: true }).exec();
  }

  async findOne(id: string): Promise<DeliveryPerson> {
    const person = await this.deliveryPersonModel.findById(id).exec();
    if (!person) {
      throw new NotFoundException(`Delivery person with ID ${id} not found`);
    }
    return person;
  }

  async updateAvailability(id: string, isAvailable: boolean): Promise<any> {
    return this.deliveryPersonModel.findByIdAndUpdate(id, { isAvailable }, { new: true }).exec();
  }

  async updateRating(id: string, newRatingScore: number): Promise<void> {
    const person = await this.findOne(id);

    const totalRating = person.rating * person.totalDeliveries;
    const newTotalDeliveries = person.totalDeliveries + 1;
    const newAverageRating = (totalRating + newRatingScore) / newTotalDeliveries;

    await this.deliveryPersonModel.findByIdAndUpdate(id, {
      rating: newAverageRating,
      totalDeliveries: newTotalDeliveries,
    });
  }

  async findOneByUserId(userId: string): Promise<DeliveryPersonDocument> {
    const person = await this.deliveryPersonModel.findOne({ userId }).exec();
    if (!person) {
      throw new NotFoundException(`Delivery person for user ID ${userId} not found`);
    }
    return person;
  }
}