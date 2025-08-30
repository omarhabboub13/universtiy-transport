import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Student } from './student.schema';
import { Model, Types } from 'mongoose';
import { CreateStudentDto } from './DTO/create-student.dto';
import { createAuthDTO } from '../auth/dto/auth.dto';
import * as bcryptt from 'bcryptjs';

@Injectable()
export class StudentService {
  constructor(
    @InjectModel(Student.name) private readonly studentModel: Model<Student>,
  ) {}
  async fetchAllStudents() {
    const students = await this.studentModel.find().exec();

    return students.map((student) => ({
      id: student._id,
      name: student.name,
      phone: student.phone,
      isActive:student.isActive
    }));
  }
  async fetchOneStudent(id: string) {
    const students = await this.studentModel.findById(id).lean().exec();
    return students;
  }
  createstudent(studentBody: CreateStudentDto) {
    const newstudent = new this.studentModel({
      name: studentBody.name,
      phone: studentBody.phone,
      password: studentBody.password,
    });
    newstudent.save();
    return {
      id: newstudent._id,
      name: newstudent.name,
      phone: newstudent.phone,
    };
  }
  async deletestudent(id: string) {
    const del = await this.studentModel.findByIdAndDelete(id).exec();
    if (del) {
      return 'deleted successfully';
    } else {
      throw new NotFoundException('err');
    }
  }
  async getoneuser(id: string) {
    const user = await this.studentModel.findById(id).exec();
    if (user) {
      return user;
    } else {
      throw new NotFoundException('email not found');
    }
  }
  async getonebyphone(studentphone: string): Promise<Student> {
    const student = await this.studentModel
      .findOne({ phone: studentphone })
      .lean()
      .exec();
    if (student) {

      return student;
    } else {
      throw new ConflictException('student not found');
    }
  }
  async updateStudent(id: string, updated: CreateStudentDto) {
    const updateData: any = {
      name: updated.name,
      phone: updated.phone,
      isActive: updated.isActive,
    };

    if (updated.password) {
      const salt = bcryptt.genSaltSync(12);
      updateData.password = bcryptt.hashSync(updated.password, salt);
    }

    const updatedStudent = await this.studentModel
      .findByIdAndUpdate(id, updateData, { new: true })
      .exec();

    if (updatedStudent) {
      return 'updated successfully';
    } else {
      throw new NotFoundException('Student not found');
    }
  }

  async getStudentsWithPresets() {
    const results = await this.studentModel.aggregate([
      {
        $lookup: {
          from: 'presets', // collection name (lowercase plural of model)
          localField: '_id', // field in student
          foreignField: 'studentId', // field in preset
          as: 'presets',
        },
      },
      {
        $project: {
          name: 1,
          phone: 1,
          presets: {
            _id: 1,
            day: 1,
            start_hour: 1,
            end_hour: 1,
          },
        },
      },
    ]);

    return { details: results };
  }
}
