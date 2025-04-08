/* eslint-disable prettier/prettier */
import { IsNotEmpty, IsString, IsMongoId, IsNumber, IsArray, IsOptional, IsEnum } from 'class-validator';
import { Geo } from '../../common/geo/schemas/geo.schema';

export class CreateAnnouncementDto {
  @IsNotEmpty()
  @IsString()
  name: string;

  @IsNotEmpty()
  @IsString()
  description: string;

  @IsNotEmpty()
  @IsMongoId()
  user: string;

  @IsNotEmpty()
  @IsMongoId()
  category: string;

  @IsOptional()
  @IsMongoId()
  subcategory: string;

  @IsNotEmpty()
  @IsMongoId()
  currency: string;

  @IsOptional()
  @IsMongoId()
  brand?: string;

  @IsOptional()
  @IsMongoId()
  type?: string;

  @IsOptional()
  @IsMongoId()
  shop?: string;

  @IsOptional()
  location?: Geo;

  @IsNumber()
  price: number;

  @IsOptional()
  rent: string;

  @IsOptional()
  condition: string;

  @IsOptional()
  weightRange: string[];

  @IsOptional()
  @IsNumber()
  quantity: number;

  @IsArray()
  @IsString({ each: true })
  images?: string[];

  @IsOptional()
  @IsEnum(['pending', 'approved', 'rejected'])
  status?: string;
}