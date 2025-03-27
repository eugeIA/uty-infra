/* eslint-disable prettier/prettier */
import { IsNotEmpty, IsString, IsMongoId, IsNumber, IsArray, IsOptional, IsEnum } from 'class-validator';
import { Geo } from '../../common/geo/schemas/geo.schema';

export class CreateAnnouncementDto {
  @IsNotEmpty()
  @IsString()
  title: string;

  @IsNotEmpty()
  @IsString()
  description: string;

  @IsNotEmpty()
  @IsMongoId()
  user: string;

  @IsNotEmpty()
  @IsMongoId()
  category: string;

  @IsNotEmpty()
  @IsMongoId()
  subcategory: string;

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

  @IsNotEmpty()
  @IsNumber()
  price: number;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  images?: string[];

  @IsOptional()
  @IsEnum(['pending', 'approved', 'rejected'])
  status?: string;
}