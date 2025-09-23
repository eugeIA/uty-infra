/* eslint-disable prettier/prettier */
import {
  IsNotEmpty,
  IsString,
  IsEmail,
  IsOptional,
  IsBoolean,
} from 'class-validator';
import { Geo } from '../../common/geo/schemas/geo.schema';

export class CreateShopDto {
  @IsNotEmpty()
  user: any

  @IsNotEmpty()
  @IsString()
  name: string;

  @IsNotEmpty()
  logo: any;

  @IsNotEmpty()
  ownerIdCard: any

  @IsOptional()
  subscription: any

  @IsOptional()
  nif: any

  @IsOptional()
  rccm: any

  @IsOptional()
  idnat: any

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsString()
  phone?: string;

  @IsOptional()
  @IsEmail()
  email?: string;

  @IsOptional()
  location?: Geo;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @IsOptional()
  @IsBoolean()
  isCorporate?: boolean;
}