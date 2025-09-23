/* eslint-disable prettier/prettier */
import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Order, OrderDocument } from './schemas/order.schema';
import { CreateOrderDto } from './dto/create-order.dto';
import { UserDocument } from 'src/users/schemas/users.schema';
import { UpdateOrderStatusDto } from './dto/update-order-status.dto';

@Injectable()
export class OrdersService {
  constructor(
    @InjectModel(Order.name) private orderModel: Model<OrderDocument>,
  ) {}

  async create(userId: string, createOrderDto: CreateOrderDto): Promise<Order> {
    const totalAmount = createOrderDto.items.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0,
    );

    const order = new this.orderModel({
      ...createOrderDto,
      userId: new Types.ObjectId(userId),
      totalAmount,
      status: 'pending',
    });

    return order.save();
  }

  async findAllForUser(userId: string): Promise<Order[]> {
    return this.orderModel
      .find({ userId: new Types.ObjectId(userId) })
      .populate('userId')
      .populate('items.productId')
      .populate('deliveryPersonId')
      .exec();
  }

  async findOne(id: string, user: UserDocument): Promise<Order> {
    const order = await this.orderModel
      .findById(id)
      .populate('userId')
      .populate({
        path: 'items.productId',
        populate: {
          path: 'shop',
          select: 'user',
        },
      })
      .populate('deliveryPersonId')
      .exec();

    if (!order) {
      throw new NotFoundException(`Order ${id} not found`);
    }

    const isBuyer = order.userId.toString() === user.id;
    const isShopOwner = order.items.some(
      (item: any) => item.productId.shop?.user.toString() === user.id,
    );

    if (!isBuyer && !isShopOwner) {
      throw new ForbiddenException('You are not allowed to view this order.');
    }

    return order;
  }

  async updateStatus(
    id: string,
    updateOrderStatusDto: UpdateOrderStatusDto,
    user: UserDocument,
  ): Promise<any> {
    const order = await this.findOne(id, user); // findOne checks basic permissions

    if (!order) {
      throw new NotFoundException(`Order ${id} not found`);
    }

    const isShopOwner = order.items.some(
      (item: any) => item.productId.shop?.user.toString() === user.id,
    );

    if (!isShopOwner) {
      throw new ForbiddenException(
        'Only the shop owner can update the order status.',
      );
    }

    return this.orderModel
      .findByIdAndUpdate(id, { status: updateOrderStatusDto.status }, { new: true })
      .exec();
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