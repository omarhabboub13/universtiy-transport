import { Injectable, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Driver } from './driver.schema';
import { Model, Types } from 'mongoose';
import { CreateDriverDto, LoginDriverDto } from './DTO/create-driver.dto';

@Injectable()
export class DriverService {
  constructor(
    @InjectModel(Driver.name) private readonly busModel: Model<Driver>,
  ) {}
  createdriver(createbody: CreateDriverDto) {
    const newdriver = new this.busModel({
      BusId: new Types.ObjectId(createbody.BusId),
      name: createbody.name,
      phone: createbody.phone,
      isActive:createbody.isActive,
    });
    return newdriver.save();
  }
  async fetchAlldrivers() {
    const drivers = await this.busModel.find().exec();
    return drivers;
  }

  async login(dto: LoginDriverDto): Promise<Driver> {
    const driver = await this.busModel.findOne({ phone: dto.phone });

    if (!driver) {
      throw new NotFoundException('Driver not found');
    }

    if (!driver.isActive) {
      throw new UnauthorizedException('Driver is not active');
    }

    return driver;
  }
  async deletedriver(id: string) {
    const del = await this.busModel.findByIdAndDelete(id).exec();
    if (del) {
      return 'deleted successfully';
    } else {
      throw new NotFoundException('err');
    }
  }
  async updatedriver(id: string, updated: CreateDriverDto) {
    const update = await this.busModel.findByIdAndUpdate(id, updated).exec();
    if (update) {
      return 'updated successfully';
    } else {
      throw new NotFoundException('err');
    }
  }
  async getDriversWithBus() {
    const drivers = await this.busModel.find().populate('BusId').exec();

    const details = drivers.map((driver) => ({
      driver: {
        _id: driver._id,
        name: driver.name,
        phone: driver.phone,
      },
      bus: driver.BusId,
    }));

    return { details };
  }
}
