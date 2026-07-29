import axios from 'axios';
import type { JobStatusResponse, UploadResponse } from '../types/upload';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api/v1';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
});

/**
 * Envoie l'image de menu au backend NestJS pour traitement OCR asynchrone (POST /api/v1/menus/upload)
 */
export async function uploadMenuImage(file: File): Promise<UploadResponse> {
  const formData = new FormData();
  formData.append('file', file);

  const response = await apiClient.post<UploadResponse>('/menus/upload', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });

  return response.data;
}

/**
 * Interroge le statut d'avancement du traitement OCR d'un job (GET /api/v1/menus/jobs/:jobId)
 */
export async function fetchJobStatus(jobId: string): Promise<JobStatusResponse> {
  const response = await apiClient.get<JobStatusResponse>(`/menus/jobs/${jobId}`);
  return response.data;
}
