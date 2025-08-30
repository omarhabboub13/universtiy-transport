import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { StudentService } from './student.service';
import { CreateStudentDto } from './DTO/create-student.dto';
import { CurrentUser } from 'src/auth/decorator/currentuser.decorator';
import { JwtAuthGuard } from 'src/auth/jwt.guard';
import { RolesGuard } from 'src/auth/admin.guard';

@Controller('student')
export class StudentController {
  constructor(private readonly studentService: StudentService) {}
  @Post()
  createstudent(@Body() Body: CreateStudentDto) {
    return this.studentService.createstudent(Body);
  }
  @Get()
  fetchOneStudent() {
    return this.studentService.fetchAllStudents();
  }
  @Get('BYstudentId')
  @UseGuards(JwtAuthGuard, RolesGuard)
  fetchStudents(@CurrentUser()
  user: { id: string; name: string }) {
    return this.studentService.fetchOneStudent(user.id);
  }
  @Delete(':id')
  delete(@Param('id') id: string) {
    return this.studentService.deletestudent(id);
  }
  @Patch(':id')
  update(@Param('id') id: string, @Body() updated: CreateStudentDto) {
    return this.studentService.updateStudent(id, updated);
  }
  @Get('withpresets')
  async studentswithprofiles() {
    return this.studentService.getStudentsWithPresets();
  }
}
