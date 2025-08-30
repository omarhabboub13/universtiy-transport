import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Vote } from './vote.schema';
import { Model, Types } from 'mongoose';
import { CreateVoteDto } from './DTO/create-vote.dto';
import { Bus } from 'src/bus/bus.schema';
import { PointTime } from 'src/point_time/pointtime.schema';
import { Point } from 'src/points/point.schema';
import { PointTimeService } from 'src/point_time/point_time.service';

@Injectable()
export class VoteService {
  constructor(
    private readonly pointTimeService: PointTimeService,
    @InjectModel(Vote.name) private readonly presetModel: Model<Vote>,
    @InjectModel(Bus.name) private readonly busModel: Model<Bus>,
    @InjectModel(Point.name) private readonly pointModel: Model<Point>,
    @InjectModel(PointTime.name)
    private readonly point_timeModel: Model<PointTime>,
  ) {}

  async createvote(createbody: CreateVoteDto, userId: string) {
    const newVote = new this.presetModel({
      studentId: new Types.ObjectId(userId),
      point_timeId: new Types.ObjectId(createbody.point_timeId),
      Date: Date.now(),
    });

    return newVote.save();
  }

  async fetchAllvotes() {
    const votes = await this.presetModel.find().exec();
    return votes;
  }

  async deletevote(id: string) {
    const del = await this.presetModel.findByIdAndDelete(id).exec();
    if (del) {
      return 'deleted successfully';
    } else {
      throw new NotFoundException('err');
    }
  }

  async updatevote(id: string, updated: CreateVoteDto) {
    const update = await this.presetModel.findByIdAndUpdate(id, updated).exec();
    if (update) {
      return 'updated successfully';
    } else {
      throw new NotFoundException('err');
    }
  }

  async getVotesWithDetails() {
    const votesDocs = await this.presetModel.find().exec();
    const busesDocs = await this.busModel.find().exec();
    const pointTimesDocs = await this.point_timeModel.find().exec();

    // Collect all unique pointIds to query their data
    const pointIds = Array.from(
      new Set(
        pointTimesDocs.map((pt) => pt.pointId?.toString()).filter(Boolean),
      ),
    );

    // Fetch points by their IDs
    const points = await this.pointModel
      .find({ _id: { $in: pointIds } })
      .exec();
    const pointMap = new Map(points.map((p) => [p.id.toString(), p]));

    // Votes array
    const votes = votesDocs.map((vote) => ({
      point_timeId: vote.point_timeId.toString(),
      studentId: vote.studentId.toString(),
    }));

    // Buses array
    const buses = busesDocs.map((bus) => ({
      _id: bus.id.toString(),
      number: bus.number,
      maxCapacity: bus.maxCapacity,
      state: bus.state,
    }));

    // Point_times array with Point info populated
    const point_times = pointTimesDocs.map((pt) => {
      const point = pointMap.get(pt.pointId?.toString());
      return {
        _id: pt.id.toString(),
        pointId: pt.pointId?.toString(),
        timeId: pt.timeId?.toString(),
        point: point
          ? {
              name: point.location,
              locationX: point.locationX,
              locationY: point.locationY,
            }
          : null,
      };
    });

    return {
      votes,
      buses,
      point_times,
    };
  }

  // New method to delete all votes
  async deleteAllVotes(): Promise<{
    success: boolean;
    message: string;
    deletedCount: number;
  }> {
    try {
      const result = await this.presetModel.deleteMany({}).exec();
      return {
        success: true,
        message: `Deleted ${result.deletedCount} votes`,
        deletedCount: result.deletedCount,
      };
    } catch (error) {
      throw new Error(`Failed to delete all votes: ${error.message}`);
    }
  }
  async gettripbuscoords(userId: string) {
    const runningtrips = await this.point_timeModel.find({ isRunning: true });
    const vote = await this.presetModel
      .findOne({ studentId: userId })
      .sort({ Date: -1 }) // Sort by Date descending
      .exec();
    const myruningtrips = runningtrips.find(
      (item) => item._id == vote?.point_timeId,
    );
    if (myruningtrips) {
      const bus = await this.busModel.findOne({ _id: myruningtrips?.busId });
      return bus;
    } else {
      throw new NotFoundException('err');
    }
  }
  async getvotebystudentId(userId: string) {
    const findtripandaldetalisactivated =
      this.pointTimeService.findAllWithDetails();

    const findtripactivated = (await findtripandaldetalisactivated).point_times;

    const vote = await this.presetModel
      .findOne({ studentId: userId })
      .sort({ Date: -1 }) // Sort by Date descending
      .exec();
    console.log('votes', vote);

    // const myruningtrips = findtripactivated.find(
    //   (item) => item._id == vote?.point_timeId,
    // );

    return vote ? true : false;
  }
}
