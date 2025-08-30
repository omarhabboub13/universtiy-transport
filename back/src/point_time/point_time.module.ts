import { Module } from '@nestjs/common';
import { PointTimeService } from './point_time.service';
import { PointTripController } from './point_time.controller';
import { MongooseModule } from '@nestjs/mongoose';
import { Point_TimeSchema, PointTime } from './pointtime.schema';
import { Vote, VoteSchema } from 'src/vote/vote.schema';
import { Bus, BusSchema } from 'src/bus/bus.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: PointTime.name, schema: Point_TimeSchema },
      { name: Vote.name, schema: VoteSchema },
      { name: Bus.name, schema: BusSchema },
    ]),
  ],
  controllers: [PointTripController],
  providers: [PointTimeService],
})
export class PointTimeModule {}
