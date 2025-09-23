import {
  IsNotEmpty,
  IsString,
  IsNumber,
  Min,
  IsPositive,
} from 'class-validator';

export class OrderItemDto {
  @IsNotEmpty()
  @IsString()
  productId: string;

  @IsNotEmpty()
  @IsNumber()
  @Min(1)
  quantity: number;

  @IsNotEmpty()
  @IsNumber()
  @IsPositive()
  price: number;
}