import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Delivery, DeliveryDocument } from './schemas/delivery.schema';
import { CreateDeliveryDto } from './dto/create-delivery.dto';
import { DeliveryPersonsService } from '../delivery-persons/delivery-persons.service';
import { FirebaseService } from '../firebase/firebase.service';
import { CollectionReference, Timestamp } from 'firebase-admin/firestore';

@Injectable()
export class DeliveriesService {
  private readonly deliveriesFirestoreCollection: CollectionReference;

  constructor(
    @InjectModel(Delivery.name) private deliveryModel: Model<DeliveryDocument>,
    private deliveryPersonsService: DeliveryPersonsService,
    private firebaseService: FirebaseService,
  ) {
    this.deliveriesFirestoreCollection =
      this.firebaseService.firestore.collection('deliveries');
  }

  async create(createDeliveryDto: CreateDeliveryDto): Promise<any> {
    // 1. Create in MongoDB
    const delivery = new this.deliveryModel(createDeliveryDto);
    const savedDelivery = await delivery.save();

    // 2. Create in Firestore for real-time tracking
    // await this.deliveriesFirestoreCollection.doc(savedDelivery._id).set({
    //   orderId: savedDelivery.orderId.toString(),
    //   userId: savedDelivery.userId.toString(),
    //   status: 'pending',
    //   createdAt: Timestamp.now(),
    //   updatedAt: Timestamp.now(),
    // });

    return savedDelivery;
  }

  async assign(deliveryId: string, deliverId: string): Promise<any> {
    const availablePersons = await this.deliveryPersonsService.findAvailable();
    if (availablePersons.length === 0) {
      throw new NotFoundException('No available delivery persons at the moment.');
    }
    // In a real app, you'd have more complex logic to choose the best person
    // const assignedPerson = av;

    // Update in MongoDB
    const updatedDelivery = await this.deliveryModel.findByIdAndUpdate(
      deliveryId,
      { deliveryPersonId: deliverId, status: 'assigned' },
      { new: true },
    );

    if (!updatedDelivery) {
      throw new NotFoundException(`Delivery with ID ${deliveryId} not found`);
    }

    // Update in Firestore
    await this.deliveriesFirestoreCollection.doc(deliveryId).update({
      deliveryPersonId: deliverId.toString(),
      status: 'assigned',
      updatedAt: Timestamp.now(),
    });

    // Mark person as unavailable
    await this.deliveryPersonsService.updateAvailability(deliverId, false);

    return updatedDelivery;
  }

  async updateStatus(deliveryId: string, status: string): Promise<any> {
    const delivery = await this.deliveryModel.findById(deliveryId);
    if (!delivery) {
      throw new NotFoundException(`Delivery with ID ${deliveryId} not found`);
    }

    const updatePayload: any = { status };
    if (status === 'delivered') {
      updatePayload.deliveredAt = new Date();
    }

    // Update MongoDB
    const updatedDelivery = await this.deliveryModel.findByIdAndUpdate(
      deliveryId,
      updatePayload,
      { new: true },
    );

    // Update Firestore
    await this.deliveriesFirestoreCollection.doc(deliveryId).update({
      status,
      updatedAt: Timestamp.now(),
    });

    // If delivered, make the person available again
    if (status === 'delivered' && delivery.deliveryPersonId) {
      await this.deliveryPersonsService.updateAvailability(delivery.deliveryPersonId.toString(), true);
    }

    return updatedDelivery;
  }
}