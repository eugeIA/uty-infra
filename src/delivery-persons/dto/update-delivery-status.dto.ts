import { IsNotEmpty, IsString, IsIn } from 'class-validator';

export class UpdateDeliveryStatusDto {
  @IsNotEmpty()
  @IsString()
  @IsIn(['picked_up', 'in_transit', 'delivered', 'failed'])
  status: string;
}