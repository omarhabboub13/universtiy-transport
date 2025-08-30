import axios from "axios";
import {
  Student,
  CreateStudentDto,
  UpdateStudentDto,
  StudentsWithPresetsResponse,
} from "../types/student.type";

const BASE_URL = `${import.meta.env.VITE_API_URL}/student`;

export const studentService = {
  async fetchAllStudents(): Promise<Student[]> {
    const res = await axios.get<Student[]>(BASE_URL);
    return res.data;
  },

  async createStudent(payload: CreateStudentDto): Promise<Student> {
    const res = await axios.post<Student>(BASE_URL, payload);
    return res.data;
  },

  async deleteStudent(id: string): Promise<string> {
    const res = await axios.delete(`${BASE_URL}/${id}`);
    return res.data;
  },

  async updateStudent(id: string, payload: UpdateStudentDto): Promise<string> {
    const res = await axios.patch(`${BASE_URL}/${id}`, payload);
    return res.data;
  },

  async fetchStudentsWithPresets(): Promise<StudentsWithPresetsResponse> {
    const res = await axios.get<StudentsWithPresetsResponse>(
      `${BASE_URL}/withpresets`
    );
    return res.data;
  },
};
