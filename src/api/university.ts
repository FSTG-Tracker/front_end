import { apiRequest } from './client';
import type {
  PageResponse,
  Etudiant,
  Professeur,
  Filiere,
  Departement,
  Module,
  Salle,
  EtudiantRequest,
  ProfesseurRequest,
  DepartementRequest,
  FiliereRequest,
  ModuleRequest,
  SalleRequest,
  CsvImportResult,
} from '../types';

// ─── Étudiants ────────────────────────────────────────────────────────────────

export function getEtudiants(page = 0, size = 50): Promise<PageResponse<Etudiant>> {
  return apiRequest<PageResponse<Etudiant>>(
    `/api/etudiants?page=${page}&size=${size}&sort=nom,asc`
  );
}

export function getEtudiant(id: number): Promise<Etudiant> {
  return apiRequest<Etudiant>(`/api/etudiants/${id}`);
}

export function createEtudiant(request: EtudiantRequest): Promise<Etudiant> {
  return apiRequest<Etudiant>('/api/etudiants', {
    method: 'POST',
    body: JSON.stringify(request),
  });
}

export function updateEtudiant(id: number, request: Partial<EtudiantRequest>): Promise<Etudiant> {
  return apiRequest<Etudiant>(`/api/etudiants/${id}`, {
    method: 'PUT',
    body: JSON.stringify(request),
  });
}

export function deleteEtudiant(id: number): Promise<void> {
  return apiRequest<void>(`/api/etudiants/${id}`, { method: 'DELETE' });
}

// ─── Professeurs ──────────────────────────────────────────────────────────────

export function getProfesseurs(page = 0, size = 50): Promise<PageResponse<Professeur>> {
  return apiRequest<PageResponse<Professeur>>(
    `/api/professeurs?page=${page}&size=${size}&sort=nom,asc`
  );
}

export function getProfesseur(id: number): Promise<Professeur> {
  return apiRequest<Professeur>(`/api/professeurs/${id}`);
}

export function createProfesseur(request: ProfesseurRequest): Promise<Professeur> {
  return apiRequest<Professeur>('/api/professeurs', {
    method: 'POST',
    body: JSON.stringify(request),
  });
}

export function updateProfesseur(id: number, request: ProfesseurRequest): Promise<Professeur> {
  return apiRequest<Professeur>(`/api/professeurs/${id}`, {
    method: 'PUT',
    body: JSON.stringify(request),
  });
}

export function deleteProfesseur(id: number): Promise<void> {
  return apiRequest<void>(`/api/professeurs/${id}`, { method: 'DELETE' });
}

// ─── Départements ─────────────────────────────────────────────────────────────

export function getDepartements(page = 0, size = 100): Promise<PageResponse<Departement>> {
  return apiRequest<PageResponse<Departement>>(
    `/api/departements?page=${page}&size=${size}&sort=nom,asc`
  );
}

export function createDepartement(request: DepartementRequest): Promise<Departement> {
  return apiRequest<Departement>('/api/departements', {
    method: 'POST',
    body: JSON.stringify(request),
  });
}

export function updateDepartement(id: number, request: DepartementRequest): Promise<Departement> {
  return apiRequest<Departement>(`/api/departements/${id}`, {
    method: 'PUT',
    body: JSON.stringify(request),
  });
}

export function deleteDepartement(id: number): Promise<void> {
  return apiRequest<void>(`/api/departements/${id}`, { method: 'DELETE' });
}

// ─── Filières ─────────────────────────────────────────────────────────────────

export function getFilieres(page = 0, size = 100): Promise<PageResponse<Filiere>> {
  return apiRequest<PageResponse<Filiere>>(
    `/api/filieres?page=${page}&size=${size}&sort=nom,asc`
  );
}

export function createFiliere(request: FiliereRequest): Promise<Filiere> {
  return apiRequest<Filiere>('/api/filieres', {
    method: 'POST',
    body: JSON.stringify(request),
  });
}

export function updateFiliere(id: number, request: FiliereRequest): Promise<Filiere> {
  return apiRequest<Filiere>(`/api/filieres/${id}`, {
    method: 'PUT',
    body: JSON.stringify(request),
  });
}

export function deleteFiliere(id: number): Promise<void> {
  return apiRequest<void>(`/api/filieres/${id}`, { method: 'DELETE' });
}

// ─── Modules ──────────────────────────────────────────────────────────────────

export function getModules(page = 0, size = 100): Promise<PageResponse<Module>> {
  return apiRequest<PageResponse<Module>>(
    `/api/modules?page=${page}&size=${size}&sort=nom,asc`
  );
}

export function createModule(request: ModuleRequest): Promise<Module> {
  return apiRequest<Module>('/api/modules', {
    method: 'POST',
    body: JSON.stringify(request),
  });
}

export function updateModule(id: number, request: ModuleRequest): Promise<Module> {
  return apiRequest<Module>(`/api/modules/${id}`, {
    method: 'PUT',
    body: JSON.stringify(request),
  });
}

export function deleteModule(id: number): Promise<void> {
  return apiRequest<void>(`/api/modules/${id}`, { method: 'DELETE' });
}

export function getModuleEtudiants(moduleId: number): Promise<Etudiant[]> {
  return apiRequest<Etudiant[]>(`/api/modules/${moduleId}/etudiants`);
}

export function addEtudiantToModule(moduleId: number, etudiantId: number): Promise<void> {
  return apiRequest<void>(`/api/modules/${moduleId}/etudiants/${etudiantId}`, { method: 'POST' });
}

export function removeEtudiantFromModule(moduleId: number, etudiantId: number): Promise<void> {
  return apiRequest<void>(`/api/modules/${moduleId}/etudiants/${etudiantId}`, { method: 'DELETE' });
}

export function importModuleCsv(moduleId: number, file: File): Promise<CsvImportResult> {
  const form = new FormData();
  form.append('file', file);
  return apiRequest<CsvImportResult>(`/api/modules/${moduleId}/etudiants/import-csv`, {
    method: 'POST',
    body: form,
  });
}

// ─── Salles ───────────────────────────────────────────────────────────────────

export function getSalles(page = 0, size = 100): Promise<PageResponse<Salle>> {
  return apiRequest<PageResponse<Salle>>(
    `/api/salles?page=${page}&size=${size}&sort=nom,asc`
  );
}

export function createSalle(request: SalleRequest): Promise<Salle> {
  return apiRequest<Salle>('/api/salles', {
    method: 'POST',
    body: JSON.stringify(request),
  });
}

export function updateSalle(id: number, request: SalleRequest): Promise<Salle> {
  return apiRequest<Salle>(`/api/salles/${id}`, {
    method: 'PUT',
    body: JSON.stringify(request),
  });
}

export function deleteSalle(id: number): Promise<void> {
  return apiRequest<void>(`/api/salles/${id}`, { method: 'DELETE' });
}
