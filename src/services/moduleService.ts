import api from './api';
import type { Module, CreateModuleData, Video, VideoStreamResponse, UpdateProgressData } from '../types';

export const moduleService = {
  // Create module
  createModule: async (courseId: string, data: CreateModuleData): Promise<Module> => {
    const response = await api.post<{ module: Module }>(`/courses/${courseId}/modules`, data);
    return response.data.module;
  },

  // Update module
  updateModule: async (moduleId: string, data: Partial<CreateModuleData>): Promise<Module> => {
    const response = await api.put<{ module: Module }>(`/modules/${moduleId}`, data);
    return response.data.module;
  },

  // Delete module
  deleteModule: async (moduleId: string): Promise<void> => {
    await api.delete(`/modules/${moduleId}`);
  },

  // Upload video to module
  uploadVideo: async (
    moduleId: string,
    file: File,
    title: string,
    description?: string,
    orderIndex?: number
  ): Promise<Video> => {
    const formData = new FormData();
    formData.append('video', file);
    formData.append('title', title);
    if (description) formData.append('description', description);
    if (orderIndex !== undefined) formData.append('orderIndex', orderIndex.toString());

    const response = await api.post<{ video: Video }>(
      `/modules/${moduleId}/videos`,
      formData,
      {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      }
    );
    return response.data.video;
  },

  // Get video stream URL
  getVideoStreamUrl: async (videoId: string): Promise<VideoStreamResponse> => {
    const response = await api.get<VideoStreamResponse>(`/videos/${videoId}/stream`);
    return response.data;
  },

  // Delete video
  deleteVideo: async (videoId: string): Promise<void> => {
    await api.delete(`/videos/${videoId}`);
  },

  // Update video progress
  updateVideoProgress: async (videoId: string, data: UpdateProgressData): Promise<void> => {
    await api.post(`/videos/${videoId}/progress`, data);
  },
};
