import { Module } from '@nestjs/common';
import { VoteService } from './vote.service';
import { VoteController } from './vote.controller';
import { MongooseModule } from '@nestjs/mongoose';
import { Vote, VoteSchema } from './vote.schema';
import { Bus, BusSchema } from 'src/bus/bus.schema';
import { Point_TimeSchema, PointTime } from 'src/point_time/pointtime.schema';
import { Point, PointSchema } from 'src/points/point.schema';
import { PointTimeService } from 'src/point_time/point_time.service';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Vote.name, schema: VoteSchema },
      { name: Bus.name, schema: BusSchema },
      { name: PointTime.name, schema: Point_TimeSchema },
      { name: Point.name, schema: PointSchema },
    ]),
  ],
  controllers: [VoteController],
  providers: [VoteService, PointTimeService],
})
export class VoteModule {}
