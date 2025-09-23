/* eslint-disable prettier/prettier */
import { PartialType } from '@nestjs/swagger';
import { CreateAnnouncementDto } from './create-announcement.dto';
// import { IsNotEmpty, IsString, IsMongoId, IsNumber, IsArray, IsOptional, IsEnum } from 'class-validator';
// import { Geo } from '../../common/geo/schemas/geo.schema';

export class UpdateAnnouncementDto extends PartialType(CreateAnnouncementDto) {}