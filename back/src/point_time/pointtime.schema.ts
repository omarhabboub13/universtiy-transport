import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

@Schema()
export class PointTime extends Document {
  @Prop({ type: Types.ObjectId, ref: 'Point', required: true })
  pointId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'Time', required: true })
  timeId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'Bus' })
  busId: Types.ObjectId;

  @Prop({
    default: () => {
      const now = new Date();

      // Manually offset UTC by +4 hours (your timezone)
      const timezoneOffsetHours = 4;
      const localNow = new Date(
        now.getTime() + timezoneOffsetHours * 60 * 60 * 1000,
      );
      return localNow;
    },
  })
  date: Date;
  @Prop()
  isRunning:boolean;
}

export const Point_TimeSchema = SchemaFactory.createForClass(PointTime);

// Composite unique index on pointId + timeId + date (normalized)
Point_TimeSchema.index({ pointId: 1, timeId: 1, date: 1 }, { unique: true });
