export interface Student {
  id: string;
  name: string;
  phone: string;
  isActive: boolean; // <-- Add this
}

export interface CreateStudentDto {
  name: string;
  phone: string;
  password: string;
}
export interface UpdateStudentDto {
  name?: string;
  phone?: string;
  password?: string;
  isActive?: boolean; // <-- Add this (optional)
}

export interface Preset {
  _id: string;
  day: string;
  start_hour: string;
  end_hour: string;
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
