import {
  Body,
  ConflictException,
  Controller,
  Delete,
  Get,
  HttpException,
  HttpStatus,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { PointTimeService } from './point_time.service';
import { CreatePointTimeDto } from './DTO/create-pointtime.dto';
import { createAuthDTO } from 'src/auth/dto/auth.dto';
import { CurrentUser } from 'src/auth/decorator/currentuser.decorator';
import { RolesGuard } from 'src/auth/admin.guard';
import { JwtAuthGuard } from 'src/auth/jwt.guard';

@Controller('point-time')
export class PointTripController {
  constructor(private readonly pointTimeService: PointTimeService) {}
  @Post()
  async create(@Body() createPointTimeDto: CreatePointTimeDto) {
    try {
      return await this.pointTimeService.createPoint_time(createPointTimeDto);
    } catch (error) {
      if (error instanceof ConflictException) {
        throw new HttpException(
          { message: 'Trip already exists', statusCode: 409 },
          HttpStatus.CONFLICT,
        );
      }
      throw error;
    }
  }
  @Post('many')
  async createmany(@Body() createPointTimeDtos: CreatePointTimeDto[]) {
    const timezoneOffsetHours = 4;

    const results: {
      success: boolean;
      data?: any;
      error?: string;
      dto?: CreatePointTimeDto;
    }[] = [];

    for (const dto of createPointTimeDtos) {
      try {
        if (dto.date) {
          // Convert input to Date object
          const inputDate = new Date(dto.date);

          // Convert local UTC+4 time to UTC by subtracting 4 hours
          const dateUTC = new Date(
            inputDate.getTime() - timezoneOffsetHours * 60 * 60 * 1000,
          );

          // Assign Date object (not string)
          dto.date = dateUTC;
        } else {
          // No date provided: set current time in UTC+4 converted to UTC
          const now = new Date();
          const nowUTC = new Date(
            now.getTime() - timezoneOffsetHours * 60 * 60 * 1000,
          );
          dto.date = nowUTC;
        }

        const created = await this.pointTimeService.createPoint_time(dto);
        results.push({ success: true, data: created });
      } catch (error) {
        if (error instanceof ConflictException) {
          results.push({
            success: false,
            error: 'Trip already exists',
            dto,
          });
        } else {
          results.push({
            success: false,
            error: error.message || 'Unknown error',
            dto,
          });
        }
      }
    }

    return results;
  }

  @Get('getpointtimebystudentId')
  @UseGuards(JwtAuthGuard, RolesGuard)
  async getvotebystudentId(@CurrentUser() user: { id: string; name: string }) {
    return this.pointTimeService.getpointbystudentId(user.id);
  }

  @Get()
  fetchPresets() {
    return this.pointTimeService.fetchAllPoint_time();
  }
  @Delete(':id')
  delete(@Param('id') id: string) {
    return this.pointTimeService.deletePoint_time(id);
  }
  @Patch(':id')
  update(@Param('id') id: string, @Body() updated: CreatePointTimeDto) {
    return this.pointTimeService.updatePoint_time(id, updated);
  }
  @Patch(':id/isRunning')
  updaupdatePoint_timetoIsRunningte(
    @Param('id') id: string,
    @Body() updated: CreatePointTimeDto,
  ) {
    return this.pointTimeService.updatePoint_timetoIsRunning(id, updated);
  }
  @Get('withdetails')
  async findAllWithDetails() {
    return this.pointTimeService.findAllWithDetails();
  }
  @Patch('bus/:id') // ✅ changed route to make it unique
  updateBusAssignment(
    @Param('id') id: string,
    @Body() updateDto: { busId: string },
  ) {
    return this.pointTimeService.updateBusAssignment(id, updateDto.busId);
  }
  @Get('previous')
  async getPreviousDayPointTimes() {
    return this.pointTimeService.repeatPreviousDayPointTimes();
  }
}
