// User types
export type UserRole = 'admin' | 'professor' | 'student';

export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: UserRole;
  isActive?: boolean;
  createdAt?: string;
}

export interface AuthResponse {
  token: string;
  user: User;
  message?: string;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  role: UserRole;
}

// Course types
export interface Course {
  id: string;
  title: string;
  description?: string;
  thumbnailUrl?: string;
  isPublished: boolean;
  professorId: string;
  professorName?: string;
  studentCount?: number;
  studentsEnrolled?: number;
  moduleCount?: number;
  videoCount?: number;
  completedVideos?: number;
  category?: string;
  difficulty?: 'beginner' | 'intermediate' | 'advanced';
  rating?: number;
  createdAt: string;
  modules?: Module[];
}

export interface CreateCourseData {
  title: string;
  description?: string;
  thumbnailUrl?: string;
}

// Module types
export interface Module {
  id: string;
  courseId: string;
  title: string;
  description?: string;
  orderIndex: number;
  videos?: Video[];
  createdAt?: string;
}

export interface CreateModuleData {
  title: string;
  description?: string;
  orderIndex?: number;
}

// Video types
export interface Video {
  id: string;
  moduleId: string;
  title: string;
  description?: string;
  duration?: number;
  orderIndex: number;
  fileSize?: number;
  completed?: boolean;
  lastPosition?: number;
  createdAt?: string;
}

export interface VideoStreamResponse {
  videoId: string;
  title: string;
  streamUrl: string;
  duration?: number;
}

export interface UpdateProgressData {
  completed: boolean;
  lastPosition: number;
}

// Enrollment types
export interface Enrollment {
  id: string;
  studentId: string;
  courseId: string;
  enrolledAt: string;
}

export interface StudentWithCourses {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  courses: {
    courseId: string;
    courseTitle: string;
    enrolledAt: string;
  }[];
}

// API Response types
export interface ApiResponse<T = unknown> {
  message?: string;
  error?: string;
  data?: T;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
}
