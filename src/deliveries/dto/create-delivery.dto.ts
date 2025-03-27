/* eslint-disable prettier/prettier */
import {
  IsNotEmpty,
  IsMongoId,
  IsString,
  IsOptional,
  IsObject,
} from 'class-validator';
import { Geo } from '../../common/geo/schemas/geo.schema';

export class CreateDeliveryDto {
  @IsNotEmpty()
  @IsMongoId()
  orderId: string;

  @IsNotEmpty()
  @IsMongoId()
  deliveryPersonId: string;

  @IsNotEmpty()
  @IsObject()
  pickupLocation: Geo;

  @IsNotEmpty()
  @IsObject()
  deliveryLocation: Geo;

  @IsOptional()
  @IsString()
  notes?: string;
}
