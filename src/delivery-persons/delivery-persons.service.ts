import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  Logger,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import {
  DeliveryPerson,
  DeliveryPersonDocument,
} from './schemas/delivery-person.schema';
import { CreateDeliveryPersonDto } from './dto/create-delivery-person.dto';
import { Delivery, DeliveryDocument } from '../deliveries/schemas/delivery.schema';
import { Order, OrderDocument } from '../orders/schemas/order.schema';
import { FirebaseService } from '../firebase/firebase.service';
import { NotificationsService } from '../notifications/notifications.service';
import { UpdateDeliveryStatusDto } from './dto/update-delivery-status.dto';
import { UpdateLocationDto } from './dto/update-location.dto';

@Injectable()
export class DeliveryPersonsService {
  private readonly logger = new Logger(DeliveryPersonsService.name);

  constructor(
    @InjectModel(DeliveryPerson.name)
    private deliveryPersonModel: Model<DeliveryPersonDocument>,
    @InjectModel(Delivery.name)
    private deliveryModel: Model<DeliveryDocument>,
    @InjectModel(Order.name)
    private orderModel: Model<OrderDocument>,
    private readonly firestoreService: FirebaseService,
    private readonly notificationsService: NotificationsService,
  ) {}

  async create(createDto: CreateDeliveryPersonDto): Promise<DeliveryPerson> {
    const deliveryPerson = new this.deliveryPersonModel(createDto);
    return deliveryPerson.save();
  }

  async findAll(): Promise<DeliveryPerson[]> {
    return this.deliveryPersonModel
      .find()
      .populate('userId', 'username image')
      .exec();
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
    return this.deliveryPersonModel
      .findByIdAndUpdate(id, { isAvailable }, { new: true })
      .exec();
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
      throw new NotFoundException(
        `Delivery person for user ID ${userId} not found`,
      );
    }
    return person;
  }

  async updateDeliveryStatus(
    userId: string,
    deliveryId: string,
    updateDto: UpdateDeliveryStatusDto,
  ): Promise<any> {
    const deliveryPerson: any = await this.findOneByUserId(userId);

    const delivery = await this.deliveryModel.findById(deliveryId).populate('orderId');

    if (!delivery) {
      throw new NotFoundException(`Delivery with ID ${deliveryId} not found`);
    }

    // Ensure deliveryPersonId is a string for comparison
    if (!delivery.deliveryPersonId || delivery.deliveryPersonId.toString() !== deliveryPerson._id.toString()) {
      throw new ForbiddenException('You are not assigned to this delivery.');
    }

    const updatePayload: any = { status: updateDto.status };
    if (updateDto.status === 'delivered') {
      updatePayload.deliveredAt = new Date();
    }

    const updatedDelivery = await this.deliveryModel.findByIdAndUpdate(
      deliveryId,
      updatePayload,
      { new: true },
    );

    if (updateDto.status === 'delivered') {
      await this.updateAvailability(deliveryPerson._id.toString(), true);
    }

    if (updatedDelivery) {
      // Update Firestore in real-time
      // this.firestoreService.updateDocument(`deliveries/${deliveryId}`, {
      //   status: updatedDelivery.status,
      //   deliveryPersonId: deliveryPerson._id.toString(),
      //   updatedAt: new Date(),
      // }).catch(err => this.logger.error('Firestore update failed', err));

      // Send push notification to the customer
      const order = updatedDelivery.orderId as OrderDocument;
      if (order && order.userId) {
        const customerId = order.userId.toString();
        let notificationTitle = 'Mise à jour de votre livraison';
        let notificationBody = `Le statut de votre livraison est maintenant : ${updateDto.status}`;

        switch (updateDto.status) {
          case 'picked_up':
            notificationBody = 'Votre commande a été récupérée par le livreur et est en route !';
            break;
          case 'delivered':
            notificationBody = 'Votre commande a été livrée. Merci !';
            break;
          case 'failed':
            notificationBody = 'La livraison de votre commande a échoué. Veuillez nous contacter.';
            break;
        }

        this.notificationsService.sendPushNotification(
          customerId,
          notificationTitle,
          notificationBody,
        ).catch(err => this.logger.error('Push notification failed', err));
      }
    }

    return updatedDelivery;
  }

  async getDeliveryPersonLocation(userId: string): Promise<any> {
    const deliveryPerson: any = await this.findOneByUserId(userId);
    if (!deliveryPerson) {
      throw new NotFoundException(
        `Delivery person with ID ${deliveryPerson._id} not found`,
      );
    }
    return deliveryPerson;
  }

  async updateDeliveryPersonLocation(
    userId: string,
    locationDto: UpdateLocationDto,
  ): Promise<DeliveryPersonDocument> {
    const deliveryPerson = await this.findOneByUserId(userId);

    const location = {
      type: 'Point',
      coordinates: [locationDto.longitude, locationDto.latitude],
    };

    const updatedDeliveryPerson = await this.deliveryPersonModel.findByIdAndUpdate(
      deliveryPerson._id,
      { location },
      { new: true },
    );

    if (updatedDeliveryPerson) {
      // Update Firestore in real-time
      // this.firestoreService.updateDocument(`delivery-persons/${deliveryPerson._id.toString()}`, {
      //   latitude: locationDto.latitude,
      //   longitude: locationDto.longitude,
      //   updatedAt: new Date(),
      // }).catch(err => this.logger.error('Firestore location update failed', err));
    }

    if (!updatedDeliveryPerson) {
      throw new NotFoundException(
        `Delivery person with ID ${deliveryPerson._id} not found`,
      );
    }

    return deliveryPerson;
  }
}