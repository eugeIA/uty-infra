/* eslint-disable prettier/prettier */
import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsNumber,
  IsArray,
  IsMongoId,
  IsBoolean,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';

class PriceRangeDto {
  @IsNumber()
  minimum: number;

  @IsNumber()
  maximum: number;
}

class WeightRangeDto {
  @IsNumber()
  valueMin: number;

  @IsNumber()
  valueMax: number;
}

export class CreateAnnouncementDto {
  @IsOptional()
  @IsMongoId()
  seller?: string;

  @IsOptional()
  @IsMongoId()
  shop?: string;

  @IsMongoId()
  @IsNotEmpty()
  category: string;

  @IsOptional()
  @IsMongoId()
  type?: string;

  @IsOptional()
  @IsMongoId()
  brand?: string;

  @IsOptional()
  @IsMongoId()
  subcategory?: string;

  @IsString()
  @IsNotEmpty()
  name: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsNumber()
  price?: number;

  @IsOptional()
  @IsNumber()
  quantity?: number;

  @IsOptional()
  @ValidateNested()
  @Type(() => PriceRangeDto)
  priceRange?: PriceRangeDto;

  @IsOptional()
  @IsNumber()
  rentPrice?: number;

  @IsOptional()
  @IsMongoId()
  currency?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  images?: string[];

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  location?: string[];

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  address?: string[];

  @IsOptional()
  @ValidateNested()
  @Type(() => WeightRangeDto)
  weightRange?: WeightRangeDto;

  @IsOptional()
  @IsString()
  offer_type?: string;

  @IsOptional()
  @IsString()
  condition?: string;

  // real estate
  @IsOptional()
  @IsString()
  area?: string;

  @IsOptional()
  @IsString()
  rooms?: string;

  @IsOptional()
  @IsString()
  rent?: string;

  @IsOptional()
  @IsString()
  isRent?: string;

  // service
  @IsOptional()
  @IsBoolean()
  availability?: boolean;

  @IsOptional()
  @IsString()
  service_area?: string;

  @IsOptional()
  @IsString()
  payment_frequency?: string;

  // mode
  @IsOptional()
  @IsString()
  size?: string;

  @IsOptional()
  @IsString()
  color?: string;

  // auto
  @IsOptional()
  @IsString()
  gearbox?: string;

  @IsOptional()
  @IsString()
  fuel?: string;

  @IsOptional()
  @IsString()
  year?: string;

  @IsOptional()
  @IsString()
  mileage?: string;

  @IsOptional()
  @IsString()
  autoModel?: string;
}