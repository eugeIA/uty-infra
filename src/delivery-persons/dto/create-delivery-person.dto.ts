import { IsString, IsNotEmpty, ValidateNested, IsIn } from 'class-validator';
import { Type } from 'class-transformer';

class VehicleDto {
  @IsString()
  @IsNotEmpty()
  model: string;

  @IsString()
  @IsNotEmpty()
  licensePlate: string;

  @IsIn(['motorcycle', 'bicycle', 'car'])
  type: string;
}

export class CreateDeliveryPersonDto {
  @IsString()
  @IsNotEmpty()
  userId: string;

  @ValidateNested()
  @Type(() => VehicleDto)
  vehicle: VehicleDto;
}