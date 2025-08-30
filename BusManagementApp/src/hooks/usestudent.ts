import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Student,
  CreateStudentDto,
  UpdateStudentDto,
  StudentsWithPresetsResponse,
} from "../types/student.type";
import { studentService } from "../services/student.services";

// GET: one Student
export const useStudents = () => {
  return useQuery<Student>({
    queryKey: ["students"],
    queryFn: () => studentService.fetchStudentById(),
    
  
  });
};

// POST: Create Student
export const useCreateStudent = () => {
  const queryClient = useQueryClient();
  return useMutation<Student, Error, CreateStudentDto>({
    mutationFn: (payload) => studentService.createStudent(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["students"] });
    },
  });
};

// DELETE: Remove Student
export const useDeleteStudent = () => {
  const queryClient = useQueryClient();
  return useMutation<string, Error, string>({
    mutationFn: (id) => studentService.deleteStudent(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["students"] });
    },
  });
};

// PUT/PATCH: Update Student
export const useUpdateStudent = () => {
  const queryClient = useQueryClient();
  return useMutation<string, Error, { id: string; payload: UpdateStudentDto }>({
    mutationFn: ({ id, payload }) => studentService.updateStudent(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["students"] });
    },
  });
};

// GET: Students with Presets
export const useStudentsWithPresets = () => {
  return useQuery<StudentsWithPresetsResponse>({
    queryKey: ["studentsWithPresets"],
    queryFn: () => studentService.fetchStudentsWithPresets(),
  });
};
