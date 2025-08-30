import { PartialType } from '@nestjs/mapped-types';
import { CreateBusDto } from './dto/create-bus.dto';

export class UpdateBusDto extends PartialType(CreateBusDto) {}

// bus.schema.ts
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

@Schema({ timestamps: true }) // Add timestamps for created/updated dates
export class Bus extends Document {
  @Prop({ required: true })
  number: string;
  @Prop({ required: true })
  maxCapacity: number;

  @Prop({ required: true })
  plateNumber: string;

  @Prop({ default: null }) // Make photo optional with default null
  photo: string;

  @Prop({ required: true, enum: ['active', 'inactive'], default: 'active' })
  state: string;

  @Prop({ required: true, default: 0 })
  currentLocationX: number;

  @Prop({ required: true, default: 0 })
  currentLocationY: number;
}

export const BusSchema = SchemaFactory.createForClass(Bus);
