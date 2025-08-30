import { Body, Controller, Delete, Get, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { PresetService } from './preset.service';
import { CreatePresetDto } from './DTO/preset.dto';
import { RolesGuard } from 'src/auth/admin.guard';
import { JwtAuthGuard } from 'src/auth/jwt.guard';
import { CurrentUser } from 'src/auth/decorator/currentuser.decorator';

@Controller('preset')
export class PresetController {
  constructor(private readonly presetService: PresetService) {}
  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)

  createpreset(@Body() body: CreatePresetDto,@CurrentUser() user: { id: string; name: string;}) {
    return this.presetService.createpreset(body,user.id);
  }
  @Get(":id")
  fetchPresets(@Param('id') id: string) {
    return this.presetService.fetchPresetsByStudentId(id);
  }
  @Delete(':id')
  delete(@Param('id') id: string) {
    return this.presetService.deletepreset(id);
  }
  @Patch(':id')
  update(@Param('id') id: string, @Body() updated: CreatePresetDto) {
    return this.presetService.updatepreset(id, updated);
  }
}
