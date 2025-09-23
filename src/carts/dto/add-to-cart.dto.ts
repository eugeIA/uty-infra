/* eslint-disable prettier/prettier */
import { IsNotEmpty, IsNumber, IsMongoId, Min } from 'class-validator';

export class AddToCartDto {
  @IsNotEmpty()
  @IsMongoId()
  productId: string;

  @IsNotEmpty()
  @IsNumber()
  @Min(1)
  quantity: number;
}