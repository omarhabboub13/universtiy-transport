import { IsNumber, IsString, IsOptional } from 'class-validator';

export class CreateBusDto {
  @IsString()
  number: string;

  @IsString()
  plateNumber: string;

  @IsOptional()
  @IsString()
  photo?: string; // This will store the file path/URL after upload

  @IsString()
  state: string;

  @IsNumber()
  currentLocationX: number;

  @IsNumber()
  currentLocationY: number;
  @IsNumber()
  maxCapacity: number;
}
