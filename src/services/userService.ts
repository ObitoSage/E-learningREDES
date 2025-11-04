import api from './api';
import type { User, RegisterData } from '../types';

export const userService = {
  // Get all users (Admin only)
  getUsers: async (role?: string, search?: string): Promise<User[]> => {
    const params: Record<string, string> = {};
    if (role) params.role = role;
    if (search) params.search = search;
    
    const response = await api.get<{ users: User[] }>('/users', { params });
    return response.data.users;
  },

  // Get user by ID (Admin only)
  getUserById: async (id: string): Promise<User> => {
    const response = await api.get<{ user: User }>(`/users/${id}`);
    return response.data.user;
  },

  // Create user (Admin only)
  createUser: async (data: RegisterData): Promise<User> => {
    const response = await api.post<{ user: User }>('/users', data);
    return response.data.user;
  },

  // Update user (Admin only)
  updateUser: async (id: string, data: Partial<User>): Promise<User> => {
    const response = await api.put<{ user: User }>(`/users/${id}`, data);
    return response.data.user;
  },

  // Delete user (Admin only)
  deleteUser: async (id: string): Promise<void> => {
    await api.delete(`/users/${id}`);
  },
};
