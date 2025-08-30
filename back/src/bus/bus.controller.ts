import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  UploadedFile,
  UseInterceptors,
  BadRequestException,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname } from 'path';
import { BusService } from './bus.service';
import { CreateBusDto } from './dto/create-bus.dto';

@Controller('bus')
export class BusController {
  constructor(private readonly busService: BusService) {}

  @Post()
  @UseInterceptors(
    FileInterceptor('photo', {
      storage: diskStorage({
        destination: './uploads/buses', // Ensure this folder exists
        filename: (req, file, cb) => {
          const uniqueSuffix =
            Date.now() + '-' + Math.round(Math.random() * 1e9);
          const ext = extname(file.originalname);
          cb(null, `bus-${uniqueSuffix}${ext}`);
        },
      }),
      fileFilter: (req, file, cb) => {
        if (!file.mimetype.match(/\/(jpg|jpeg|png|gif)$/)) {
          return cb(
            new BadRequestException('Only image files are allowed!'),
            false,
          );
        }
        cb(null, true);
      },
      limits: { fileSize: 10 * 1024 * 1024 }, // 10MB max
    }),
  )
  createpreset(
    @Body() body: CreateBusDto,
    @UploadedFile() file?: Express.Multer.File,
  ) {
    if (file) {
      body.photo = `/uploads/buses/${file.filename}`;
    }
    return this.busService.createbus(body);
  }

  @Get()
  fetchPresets() {
    return this.busService.fetchAllbuses();
  }

  @Delete(':id')
  delete(@Param('id') id: string) {
    return this.busService.deletebus(id);
  }

  @Patch(':id')
  @UseInterceptors(
    FileInterceptor('photo', {
      storage: diskStorage({
        destination: './uploads/buses',
        filename: (req, file, cb) => {
          const uniqueSuffix =
            Date.now() + '-' + Math.round(Math.random() * 1e9);
          const ext = extname(file.originalname);
          cb(null, `bus-${uniqueSuffix}${ext}`);
        },
      }),
      fileFilter: (req, file, cb) => {
        if (!file.mimetype.match(/\/(jpg|jpeg|png|gif)$/)) {
          return cb(
            new BadRequestException('Only image files are allowed!'),
            false,
          );
        }
        cb(null, true);
      },
      limits: { fileSize: 10 * 1024 * 1024 },
    }),
  )
  update(
    @Param('id') id: string,
    @Body() updated: CreateBusDto,
    @UploadedFile() file?: Express.Multer.File,
  ) {
    if (file) {
      updated.photo = `/uploads/buses/${file.filename}`;
    }
    return this.busService.updatebus(id, updated);
  }

  @Patch(':id/updatelocation')
  updatelocation(@Param('id') id: string, @Body() updated: CreateBusDto) {
    return this.busService.updatebuslocation(id, updated);
  }
  @Get(':id')
  async getBusById(@Param('id') id: string) {
    return this.busService.getBusById(id);
  }
  @Get('withtrips')
  async buswithtrips() {
    return this.busService.getBusesWithTrips();
  }
}
