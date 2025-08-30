import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Bus } from './bus.schema';
import { Model } from 'mongoose';
import { CreateBusDto } from './dto/create-bus.dto';
import * as fs from 'fs';
import * as path from 'path';

@Injectable()
export class BusService {
  constructor(@InjectModel(Bus.name) private readonly busModel: Model<Bus>) {}

  async createbus(createbody: CreateBusDto) {
    const newBus = new this.busModel({
      number: createbody.number,
      plateNumber: createbody.plateNumber,
      photo: createbody.photo,
      state: createbody.state,
      currentLocationX: createbody.currentLocationX,
      currentLocationY: createbody.currentLocationY,
      maxCapacity: createbody.maxCapacity,
    });

    return newBus.save();
  }

  async fetchAllbuses() {
    // No changes needed here as the model already includes capacity
    const buses = await this.busModel.find().exec();
    return buses;
  }

  async deletebus(id: string) {
    const bus = await this.busModel.findById(id).exec();
    if (!bus) {
      throw new NotFoundException('Bus not found');
    }

    if (bus.photo) {
      this.deletePhotoFile(bus.photo);
    }

    const del = await this.busModel.findByIdAndDelete(id).exec();
    if (del) {
      return 'deleted successfully';
    } else {
      throw new NotFoundException('err');
    }
  }

  async updatebus(id: string, updated: CreateBusDto) {
    if (updated.photo) {
      const existingBus = await this.busModel.findById(id).exec();
      if (
        existingBus &&
        existingBus.photo &&
        existingBus.photo !== updated.photo
      ) {
        this.deletePhotoFile(existingBus.photo);
      }
    }

    // Make sure capacity is included in the update
    const update = await this.busModel
      .findByIdAndUpdate(
        id,
        {
          number: updated.number,
          plateNumber: updated.plateNumber,
          photo: updated.photo,
          state: updated.state,
          currentLocationX: updated.currentLocationX,
          currentLocationY: updated.currentLocationY,
          capacity: updated.maxCapacity, // <-- Added here
        },
        { new: true },
      )
      .exec();

    if (update) {
      return update;
    } else {
      throw new NotFoundException('err');
    }
  }
  async updatebuslocation(id: string, updated: CreateBusDto) {
    const busLocation = await this.busModel.findByIdAndUpdate(id, {
      currentLocationX: updated.currentLocationX,
      currentLocationY: updated.currentLocationY,
    });

    return busLocation;
  }

  async getBusesWithTrips() {
    const busesWithTrips = await this.busModel
      .aggregate([
        {
          $lookup: {
            from: 'trips',
            localField: '_id',
            foreignField: 'busId',
            as: 'trips',
          },
        },
      ])
      .exec();

    return { details: busesWithTrips };
  }
  async getBusById(id: string): Promise<Bus> {
    const bus = await this.busModel.findById(id);
    if (!bus) {
      throw new NotFoundException('Bus not found');
    }
    return bus;
  }
  private deletePhotoFile(photoPath: string) {
    try {
      const cleanPath = photoPath.startsWith('/')
        ? photoPath.substring(1)
        : photoPath;
      const fullPath = path.join(process.cwd(), cleanPath);

      if (fs.existsSync(fullPath)) {
        fs.unlinkSync(fullPath);
      }
    } catch (error) {
      console.error(`Error deleting photo file: ${photoPath}`, error);
    }
  }
}
