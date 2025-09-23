/* eslint-disable prettier/prettier */
import { IsNotEmpty, IsString, IsOptional, IsBoolean, IsMongoId } from 'class-validator';

export class CreateSubcategoryDto {
  @IsNotEmpty()
  @IsString()
  name: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsNotEmpty()
  @IsMongoId()
  category: string;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}