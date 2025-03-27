/* eslint-disable prettier/prettier */
import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Order, OrderDocument } from './schemas/order.schema';
import { CreateOrderDto } from './dto/create-order.dto';

@Injectable()
export class OrdersService {
  constructor(
    @InjectModel(Order.name) private orderModel: Model<OrderDocument>,
  ) {}

  async create(createOrderDto: CreateOrderDto): Promise<Order> {
    const totalAmount = createOrderDto.items.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0
    );

    const order = new this.orderModel({
      ...createOrderDto,
      userId: new Types.ObjectId(createOrderDto.userId),
      totalAmount,
      status: 'pending',
    });

    return order.save();
  }

  async findAll(): Promise<Order[]> {
    return this.orderModel
      .find()
      .populate('userId')
      .populate('items.productId')
      .populate('deliveryPersonId')
      .exec();
  }

  async findOne(id: string): Promise<Order> {
    const order = await this.orderModel
      .findById(id)
      .populate('userId')
      .populate('items.productId')
      .populate('deliveryPersonId')
      .exec();

    if (!order) {
      throw new NotFoundException(`Order ${id} not found`);
    }
    return order;
  }

  async updateStatus(id: string, status: string): Promise<Order> {
    const order = await this.orderModel
      .findByIdAndUpdate(
        id,
        { status },
        { new: true }
      )
      .exec();

    if (!order) {
      throw new NotFoundException(`Order ${id} not found`);
    }
    return order;
  }

  async assignDeliveryPerson(id: string, deliveryPersonId: string): Promise<Order> {
    const order = await this.orderModel
      .findByIdAndUpdate(
        id,
        { 
          deliveryPersonId: new Types.ObjectId(deliveryPersonId),
          status: 'confirmed'
        },
        { new: true }
      )
      .exec();

    if (!order) {
      throw new NotFoundException(`Order ${id} not found`);
    }
    return order;
  }
}