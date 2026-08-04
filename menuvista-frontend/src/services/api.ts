import axios from 'axios';
import type { JobStatusResponse, UploadResponse, MenuPreviewResponse, UpdatePlatPayload, PlatPreview } from '../types/upload';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001/api/v1';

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

  const response = await apiClient.post<UploadResponse>('/menus/upload', formData);

  return response.data;
}

/**
 * Interroge le statut d'avancement du traitement OCR d'un job (GET /api/v1/menus/jobs/:jobId)
 */
export async function fetchJobStatus(jobId: string): Promise<JobStatusResponse> {
  const response = await apiClient.get<JobStatusResponse>(`/menus/jobs/${jobId}`);
  return response.data;
}

/**
 * Récupère l'aperçu du menu structuré persistant (S2-04: GET /api/v1/menus/:menuId/preview)
 */
export async function fetchMenuPreview(menuId: string): Promise<MenuPreviewResponse> {
  const response = await apiClient.get<MenuPreviewResponse>(`/menus/${menuId}/preview`);
  return response.data;
}

/**
 * Récupère la liste des allergènes système disponibles (GET /api/v1/menus/allergens)
 */
export async function fetchSystemAllergens(): Promise<{ allergenes: string[] }> {
  const response = await apiClient.get<{ allergenes: string[] }>('/menus/allergens');
  return response.data;
}

/**
 * Ajoute un nouvel allergène au système (POST /api/v1/menus/allergens)
 */
export async function createSystemAllergen(name: string): Promise<{ allergenes: string[] }> {
  const response = await apiClient.post<{ allergenes: string[] }>('/menus/allergens', { name });
  return response.data;
}

/**
 * Met à jour les allergènes affectés à un plat (PATCH /api/v1/menus/plats/:platId/allergens)
 */
export async function updatePlatAllergens(platId: string, allergenes: string[]): Promise<{ message: string; allergenes: string[] }> {
  const response = await apiClient.patch<{ message: string; allergenes: string[] }>(`/menus/plats/${platId}/allergens`, { allergenes });
  return response.data;
}

/**
 * Met à jour les détails d'un plat (PATCH /api/v1/menus/plats/:platId)
 */
export async function updatePlatDetails(platId: string, payload: UpdatePlatPayload): Promise<{ message: string; plat: PlatPreview }> {
  const response = await apiClient.patch<{ message: string; plat: PlatPreview }>(`/menus/plats/${platId}`, payload);
  return response.data;
}

/**
 * Retourne l'URL complète pour afficher l'image source du menu.
 */
export function getOriginalImageUrl(imagePath?: string | null): string | null {
  if (!imagePath) return null;
  if (imagePath.startsWith('http://') || imagePath.startsWith('https://')) return imagePath;
  // Convert relative server path (e.g. uploads/xyz.jpg) to full backend URL
  const serverOrigin = API_BASE_URL.replace('/api/v1', '');
  const cleanPath = imagePath.replace(/^(\.\/|\/)/, '');
  return `${serverOrigin}/${cleanPath}`;
}

