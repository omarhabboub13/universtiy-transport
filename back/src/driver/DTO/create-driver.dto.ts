import { IsBoolean, IsString } from 'class-validator';

export class CreateDriverDto {
  @IsString()
  name: string;
  @IsString()
  phone: string;
  @IsString()
  BusId: string;
  @IsBoolean()
  isActive: boolean;
}

// src/driver/dto/login-driver.dto.ts

export class LoginDriverDto {
  @IsString()
  phone: string;
}
