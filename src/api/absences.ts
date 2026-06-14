import { apiRequest } from './client';
import type { Absence, AbsenceRequest, PageResponse } from '../types';

export function getAbsences(page = 0, size = 20): Promise<PageResponse<Absence>> {
  return apiRequest<PageResponse<Absence>>(
    `/api/absences?page=${page}&size=${size}&sort=dateSeance,desc`
  );
}

export function getAbsence(id: number): Promise<Absence> {
  return apiRequest<Absence>(`/api/absences/${id}`);
}

export function getAbsencesByEtudiant(etudiantId: number): Promise<Absence[]> {
  return apiRequest<Absence[]>(`/api/absences/etudiant/${etudiantId}`);
}

export function createAbsence(request: AbsenceRequest): Promise<Absence> {
  return apiRequest<Absence>('/api/absences', {
    method: 'POST',
    body: JSON.stringify(request),
  });
}

export function updateAbsence(id: number, request: AbsenceRequest): Promise<Absence> {
  return apiRequest<Absence>(`/api/absences/${id}`, {
    method: 'PUT',
    body: JSON.stringify(request),
  });
}

export function justifierAbsence(id: number, justification: string): Promise<Absence> {
  return apiRequest<Absence>(`/api/absences/${id}/justifier`, {
    method: 'PATCH',
    body: JSON.stringify(justification),
  });
}

export function deleteAbsence(id: number): Promise<void> {
  return apiRequest<void>(`/api/absences/${id}`, { method: 'DELETE' });
}
