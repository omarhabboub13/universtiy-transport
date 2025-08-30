import { Preset } from "./preset.type";

export interface Student {
  id: string;
  name: string;
  phone: string;
}

export interface CreateStudentDto {
  name: string;
  phone: string;
  password: string;
}

export interface UpdateStudentDto {
  name: string;
  phone: string;
  password: string;
}

export interface StudentWithPresets {
  _id: string;
  name: string;
  phone: string;
  presets: Preset[];
}

export interface StudentsWithPresetsResponse {
  details: StudentWithPresets[];
}
