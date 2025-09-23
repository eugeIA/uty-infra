/* eslint-disable prettier/prettier */
import { IsNotEmpty, IsString, IsOptional, IsBoolean, IsNumber, MinLength, MaxLength } from 'class-validator';

export class CreateCurrencyDto {
  @IsNotEmpty()
  @IsString()
  @MinLength(2)
  @MaxLength(3)
  code: string;

  @IsNotEmpty()
  @IsString()
  name: string;

  @IsNotEmpty()
  @IsString()
  symbol: string;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @IsOptional()
  @IsNumber()
  exchangeRate?: number;
}