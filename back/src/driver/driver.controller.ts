import { Body, Controller, Delete, Get, Param, Patch, Post, Query } from '@nestjs/common';
import { DriverService } from './driver.service';
import { CreateDriverDto, LoginDriverDto } from './DTO/create-driver.dto';
import { Driver } from './driver.schema';

@Controller('driver')
export class DriverController {
  constructor(private readonly driverService: DriverService) {}
  @Post()
  createpreset(@Body() body: CreateDriverDto) {
    return this.driverService.createdriver(body);
  }
  @Post('driver-login')
  async login(@Body() dto: LoginDriverDto): Promise<Driver> {
    return this.driverService.login(dto);
  }
  @Get()
  fetchPresets() {
    return this.driverService.fetchAlldrivers();
  }

  @Delete(':id')
  delete(@Param('id') id: string) {
    return this.driverService.deletedriver(id);
  }
  @Patch(':id')
  update(@Param('id') id: string, @Body() updated: CreateDriverDto) {
    return this.driverService.updatedriver(id, updated);
  }
  @Get('withbus')
  async druverwithbus() {
    return this.driverService.getDriversWithBus();
  }
}
