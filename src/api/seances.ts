import { apiRequest } from './client';
import type { PageResponse, Seance, SeanceRequest } from '../types';

export function getSeances(page = 0, size = 50): Promise<PageResponse<Seance>> {
  return apiRequest<PageResponse<Seance>>(
    `/api/seances?page=${page}&size=${size}&sort=dateDebut,desc`
  );
}

export function getSeance(id: number): Promise<Seance> {
  return apiRequest<Seance>(`/api/seances/${id}`);
}

export function createSeance(request: SeanceRequest): Promise<Seance> {
  return apiRequest<Seance>('/api/seances', {
    method: 'POST',
    body: JSON.stringify(request),
  });
}

export function updateSeance(id: number, request: SeanceRequest): Promise<Seance> {
  return apiRequest<Seance>(`/api/seances/${id}`, {
    method: 'PUT',
    body: JSON.stringify(request),
  });
}

export function deleteSeance(id: number): Promise<void> {
  return apiRequest<void>(`/api/seances/${id}`, { method: 'DELETE' });
}

export function getTimetable(
  from: string,
  to: string,
  professeurId?: number | null,
  filiereId?: number | null
): Promise<Seance[]> {
  const params = new URLSearchParams({ from, to });
  if (professeurId) params.set('professeurId', String(professeurId));
  if (filiereId) params.set('filiereId', String(filiereId));
  return apiRequest<Seance[]>(`/api/seances/timetable?${params}`);
}

export function getMyTimetable(from: string, to: string): Promise<Seance[]> {
  return apiRequest<Seance[]>(`/api/seances/timetable/me?from=${from}&to=${to}`);
}
