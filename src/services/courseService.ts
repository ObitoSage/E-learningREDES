import api from './api';
import type { Course, CreateCourseData, StudentWithCourses } from '../types';

export const courseService = {
  // Get all courses (filtered by role)
  getCourses: async (search?: string): Promise<Course[]> => {
    const params = search ? { search } : {};
    const response = await api.get<{ courses: Course[] }>('/courses', { params });
    return response.data.courses;
  },

  // Get course by ID
  getCourseById: async (id: string): Promise<Course> => {
    const response = await api.get<{ course: Course }>(`/courses/${id}`);
    return response.data.course;
  },

  // Create course
  createCourse: async (data: CreateCourseData): Promise<Course> => {
    const response = await api.post<{ course: Course }>('/courses', data);
    return response.data.course;
  },

  // Update course
  updateCourse: async (id: string, data: Partial<CreateCourseData>): Promise<Course> => {
    const response = await api.put<{ course: Course }>(`/courses/${id}`, data);
    return response.data.course;
  },

  // Delete course
  deleteCourse: async (id: string): Promise<void> => {
    await api.delete(`/courses/${id}`);
  },

  // Enroll student in course (Admin only)
  enrollStudent: async (courseId: string, studentId: string): Promise<void> => {
    await api.post(`/courses/${courseId}/enroll`, { studentId });
  },

  // Unenroll student from course (Admin only)
  unenrollStudent: async (courseId: string, studentId: string): Promise<void> => {
    await api.delete(`/courses/${courseId}/enroll/${studentId}`);
  },

  // Get students with their enrollments (Admin only)
  getStudentsWithEnrollments: async (): Promise<StudentWithCourses[]> => {
    const response = await api.get<{ students: StudentWithCourses[] }>('/users/students/enrollments');
    return response.data.students;
  },
};
