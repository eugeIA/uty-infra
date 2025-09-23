/* eslint-disable prettier/prettier */
import { IsUrl, IsArray, IsString, IsOptional } from 'class-validator';

export class CreateWebhookDto {
  @IsUrl({}, { message: 'L\'URL fournie n\'est pas valide.' })
  url: string;

  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  events?: string[];
}