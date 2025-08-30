import { IsBoolean, IsDateString, IsOptional, IsString } from 'class-validator';

export class CreatePointTimeDto {
  @IsString()
  pointId: string;

  @IsString()
  timeId: string;

  @IsOptional()
  date?: Date;

  @IsOptional()
  @IsString()
  busId?: string;
  @IsBoolean()
  isRunning: boolean;
}
