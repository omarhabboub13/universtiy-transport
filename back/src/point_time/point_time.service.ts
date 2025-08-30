import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { PointTime } from './pointtime.schema';
import { Model, Types } from 'mongoose';
import { CreatePointTimeDto } from './DTO/create-pointtime.dto';
import { Vote } from 'src/vote/vote.schema';
import { Bus } from 'src/bus/bus.schema';

@Injectable()
export class PointTimeService {
  constructor(
    @InjectModel(PointTime.name)
    private readonly point_tripModel: Model<PointTime>,

    @InjectModel(Vote.name)
    private readonly voteModel: Model<Vote>,

    @InjectModel(Bus.name)
    private readonly busModel: Model<Bus>,
  ) {}
  async createPoint_time(createbody: CreatePointTimeDto) {
    try {
      const payload: any = {
        pointId: new Types.ObjectId(createbody.pointId),
        timeId: new Types.ObjectId(createbody.timeId),
      };

      // Set the 'date' field in local (UAE) time
      if (createbody.date) {
        payload.date = new Date(createbody.date); // Assume it's already in UAE time
      } else {
        const now = new Date();
        const timezoneOffsetHours = 4;
        const uaeNow = new Date(
          now.getTime() + timezoneOffsetHours * 60 * 60 * 1000,
        );
        payload.date = uaeNow;
      }

      if (createbody.busId && Types.ObjectId.isValid(createbody.busId)) {
        payload.busId = new Types.ObjectId(createbody.busId);
      }

      const newTrip = new this.point_tripModel(payload);
      return await newTrip.save();
    } catch (error) {
      if (error.code === 11000) {
        throw new ConflictException('Trip already exists');
      }
      throw error;
    }
  }

  async fetchAllPoint_time() {
    const now = new Date();
    const pointtime = await this.point_tripModel
      .find({
        date: {
          $lte: now,
        },
        $expr: {
          $lte: [now, { $add: ['$date', 1000 * 60 * 60 * 6] }],
        },
      })
      .exec();

    return pointtime;
  }

  async deletePoint_time(id: string) {
    const del = await this.point_tripModel.findByIdAndDelete(id).exec();
    if (del) {
      return 'deleted successfully';
    } else {
      throw new NotFoundException('err');
    }
  }
  // point-time.service.ts
  async updateBusAssignment(id: string, busId: string) {
    return this.point_tripModel.findByIdAndUpdate(
      id,
      { bus: busId },
      { new: true },
    );
  }

  private toObjectIds(dto: CreatePointTimeDto) {
    return {
      pointId: new Types.ObjectId(dto.pointId),
      timeId: new Types.ObjectId(dto.timeId),
      busId: new Types.ObjectId(dto.busId),
    };
  }

  async updatePoint_time(id: string, updated: CreatePointTimeDto) {
    const updateData = {
      busId: new Types.ObjectId(updated.busId),
      isRunning: updated.isRunning,
    };

    const update = await this.point_tripModel
      .findByIdAndUpdate(id, updateData)
      .exec();
    if (update) {
      return 'updated successfully';
    } else {
      throw new NotFoundException('err');
    }
  }
  async updatePoint_timetoIsRunning(id: string, updated: CreatePointTimeDto) {
    const updateData = {
      isRunning: updated.isRunning,
    };

    const update = await this.point_tripModel
      .findByIdAndUpdate(id, updateData)
      .exec();
    if (update) {
      return 'updated successfully';
    } else {
      throw new NotFoundException('err');
    }
  }

  async findAllWithDetails() {
    const now = new Date();

    // Manually offset UTC by +4 hours (your timezone)
    const timezoneOffsetHours = 4;
    const localNow = new Date(
      now.getTime() + timezoneOffsetHours * 60 * 60 * 1000,
    );

    const point_times = await this.point_tripModel
      .find({
        $expr: {
          $lte: [
            localNow,
            { $add: ['$date', 1000 * 60 * 60 * 6] }, // date + 6 hours
          ],
        },
      })
      .populate('pointId')
      .populate('timeId')
      .populate('busId')
      .exec();

    const votes = await this.voteModel.find().exec();
    const buses = await this.busModel.find().exec();

    return {
      votes,
      buses,
      point_times,
    };
  }

  // point-time.service.ts
  async findPreviousDayPointTimes() {
    const timezoneOffsetHours = 4;

    const now = new Date();

    // Get today's UTC midnight
    const todayUtcMidnight = new Date(
      Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()),
    );

    // Get midnight in UAE (UTC+4)
    const todayUaeMidnight = new Date(
      todayUtcMidnight.getTime() + timezoneOffsetHours * 60 * 60 * 1000,
    );
    const yesterdayUaeMidnight = new Date(
      todayUaeMidnight.getTime() - 24 * 60 * 60 * 1000,
    );

    const point_times = await this.point_tripModel
      .find({
        date: {
          $gte: yesterdayUaeMidnight,
          $lt: todayUaeMidnight,
        },
      })
      .populate('pointId')
      .populate('timeId')
      .populate('busId')
      .exec();

    return point_times;
  }

  async repeatPreviousDayPointTimes() {
    const allPointtimeArry = await this.findPreviousDayPointTimes();

    const a = allPointtimeArry.map((x) => {
      const inputData = {
        pointId: new Types.ObjectId(
          typeof x.pointId === 'object' ? x.pointId._id : x.pointId,
        ),
        timeId: new Types.ObjectId(
          typeof x.timeId === 'object' ? x.timeId._id : x.timeId,
        ),
      };

      return new this.point_tripModel(inputData).save();
    });

    return await Promise.all(a);
  }

  async getpointbystudentId(userId: string) {
    const vote = await this.voteModel
      .findOne({ studentId: userId })
      .sort({ Date: -1 }) // Sort by Date descending
      .exec();

    const pointtime = await this.point_tripModel
      .findOne(vote?.point_timeId)
      .lean()
      .exec();
  }
}
