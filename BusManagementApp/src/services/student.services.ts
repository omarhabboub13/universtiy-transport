import { useAuthStore } from "@/app/utils/zustand";
import axios from "axios";
import { jwtDecode } from "jwt-decode";
import {
  CreateStudentDto,
  Student,
  StudentsWithPresetsResponse,
  UpdateStudentDto,
} from "../types/student.type";
import { TokenPayload } from "../types/TokenPayload";

const BASE_URL = `http://192.168.74.11:3000/student`;

export const studentService = {
  async fetchAllStudents(): Promise<Student[]> {
    const res = await axios.get<Student[]>(BASE_URL);
    return res.data;
  },

  async createStudent(payload: CreateStudentDto): Promise<Student> {
    const res = await axios.post<Student>(BASE_URL, payload);
    return res.data;
  },
  async fetchStudentById(): Promise<Student> {
    try {
      const token = useAuthStore.getState().token;
      const decoded = token ? jwtDecode<TokenPayload>(token) : null;

      if (!decoded?.id) {
        throw new Error("No valid token found");
      }

      const response = await axios.get(`${BASE_URL}/BYstudentId`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      console.log(`${BASE_URL}/BYstudentId`);
      console.log("38 in student service DATA ", response.data);

      return response.data;
    } catch (error) {
      console.error("Error fetching student:", error);
      throw error;
    }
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
