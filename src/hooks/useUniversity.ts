import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  addEtudiantToModule,
  importModuleCsv,
  createDepartement,
  createEtudiant,
  createFiliere,
  createModule,
  createProfesseur,
  createSalle,
  deleteDepartement,
  deleteEtudiant,
  deleteFiliere,
  deleteModule,
  deleteProfesseur,
  deleteSalle,
  getDepartements,
  getEtudiants,
  getFilieres,
  getModuleEtudiants,
  getModules,
  getProfesseurs,
  getSalles,
  removeEtudiantFromModule,
  updateDepartement,
  updateEtudiant,
  updateFiliere,
  updateModule,
  updateProfesseur,
  updateSalle,
} from '../api/university';
import type {
  CsvImportResult,
  Departement,
  DepartementRequest,
  Etudiant,
  EtudiantRequest,
  Filiere,
  FiliereRequest,
  Module,
  ModuleRequest,
  PageResponse,
  Professeur,
  ProfesseurRequest,
  Salle,
  SalleRequest,
} from '../types';

// Re-export Etudiant for convenience in consumers
export type { Etudiant };

// ─── Étudiants ────────────────────────────────────────────────────────────────

export function useEtudiants(page = 0, size = 50) {
  return useQuery<PageResponse<Etudiant>>({
    queryKey: ['etudiants', page, size],
    queryFn: () => getEtudiants(page, size),
  });
}

export function useCreateEtudiant() {
  const qc = useQueryClient();
  return useMutation<Etudiant, Error, EtudiantRequest>({
    mutationFn: createEtudiant,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['etudiants'] }),
  });
}

export function useUpdateEtudiant() {
  const qc = useQueryClient();
  return useMutation<Etudiant, Error, { id: number; data: Partial<EtudiantRequest> }>({
    mutationFn: ({ id, data }) => updateEtudiant(id, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['etudiants'] }),
  });
}

export function useDeleteEtudiant() {
  const qc = useQueryClient();
  return useMutation<void, Error, number>({
    mutationFn: deleteEtudiant,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['etudiants'] }),
  });
}

// ─── Professeurs ──────────────────────────────────────────────────────────────

export function useProfesseurs(page = 0, size = 50) {
  return useQuery<PageResponse<Professeur>>({
    queryKey: ['professeurs', page, size],
    queryFn: () => getProfesseurs(page, size),
  });
}

export function useCreateProfesseur() {
  const qc = useQueryClient();
  return useMutation<Professeur, Error, ProfesseurRequest>({
    mutationFn: createProfesseur,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['professeurs'] }),
  });
}

export function useUpdateProfesseur() {
  const qc = useQueryClient();
  return useMutation<Professeur, Error, { id: number; data: ProfesseurRequest }>({
    mutationFn: ({ id, data }) => updateProfesseur(id, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['professeurs'] }),
  });
}

export function useDeleteProfesseur() {
  const qc = useQueryClient();
  return useMutation<void, Error, number>({
    mutationFn: deleteProfesseur,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['professeurs'] }),
  });
}

// ─── Départements ─────────────────────────────────────────────────────────────

export function useDepartements(page = 0, size = 100) {
  return useQuery<PageResponse<Departement>>({
    queryKey: ['departements', page, size],
    queryFn: () => getDepartements(page, size),
  });
}

export function useCreateDepartement() {
  const qc = useQueryClient();
  return useMutation<Departement, Error, DepartementRequest>({
    mutationFn: createDepartement,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['departements'] }),
  });
}

export function useUpdateDepartement() {
  const qc = useQueryClient();
  return useMutation<Departement, Error, { id: number; data: DepartementRequest }>({
    mutationFn: ({ id, data }) => updateDepartement(id, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['departements'] }),
  });
}

export function useDeleteDepartement() {
  const qc = useQueryClient();
  return useMutation<void, Error, number>({
    mutationFn: deleteDepartement,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['departements'] }),
  });
}

// ─── Filières ─────────────────────────────────────────────────────────────────

export function useFilieres(page = 0, size = 100) {
  return useQuery<PageResponse<Filiere>>({
    queryKey: ['filieres', page, size],
    queryFn: () => getFilieres(page, size),
  });
}

export function useCreateFiliere() {
  const qc = useQueryClient();
  return useMutation<Filiere, Error, FiliereRequest>({
    mutationFn: createFiliere,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['filieres'] }),
  });
}

export function useUpdateFiliere() {
  const qc = useQueryClient();
  return useMutation<Filiere, Error, { id: number; data: FiliereRequest }>({
    mutationFn: ({ id, data }) => updateFiliere(id, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['filieres'] }),
  });
}

export function useDeleteFiliere() {
  const qc = useQueryClient();
  return useMutation<void, Error, number>({
    mutationFn: deleteFiliere,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['filieres'] }),
  });
}

// ─── Modules ──────────────────────────────────────────────────────────────────

export function useModules(page = 0, size = 100) {
  return useQuery<PageResponse<Module>>({
    queryKey: ['modules', page, size],
    queryFn: () => getModules(page, size),
  });
}

export function useCreateModule() {
  const qc = useQueryClient();
  return useMutation<Module, Error, ModuleRequest>({
    mutationFn: createModule,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['modules'] }),
  });
}

export function useUpdateModule() {
  const qc = useQueryClient();
  return useMutation<Module, Error, { id: number; data: ModuleRequest }>({
    mutationFn: ({ id, data }) => updateModule(id, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['modules'] }),
  });
}

export function useDeleteModule() {
  const qc = useQueryClient();
  return useMutation<void, Error, number>({
    mutationFn: deleteModule,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['modules'] }),
  });
}

export function useModuleEtudiants(moduleId: number | null) {
  return useQuery<Etudiant[]>({
    queryKey: ['module-etudiants', moduleId],
    queryFn: () => getModuleEtudiants(moduleId!),
    enabled: moduleId !== null,
  });
}

export function useAddEtudiantToModule() {
  const qc = useQueryClient();
  return useMutation<void, Error, { moduleId: number; etudiantId: number }>({
    mutationFn: ({ moduleId, etudiantId }) => addEtudiantToModule(moduleId, etudiantId),
    onSuccess: (_data, { moduleId }) => qc.invalidateQueries({ queryKey: ['module-etudiants', moduleId] }),
  });
}

export function useRemoveEtudiantFromModule() {
  const qc = useQueryClient();
  return useMutation<void, Error, { moduleId: number; etudiantId: number }>({
    mutationFn: ({ moduleId, etudiantId }) => removeEtudiantFromModule(moduleId, etudiantId),
    onSuccess: (_data, { moduleId }) => qc.invalidateQueries({ queryKey: ['module-etudiants', moduleId] }),
  });
}

export function useImportModuleCsv() {
  const qc = useQueryClient();
  return useMutation<CsvImportResult, Error, { moduleId: number; file: File }>({
    mutationFn: ({ moduleId, file }) => importModuleCsv(moduleId, file),
    onSuccess: (_data, { moduleId }) => qc.invalidateQueries({ queryKey: ['module-etudiants', moduleId] }),
  });
}

// ─── Salles ───────────────────────────────────────────────────────────────────

export function useSalles(page = 0, size = 100) {
  return useQuery<PageResponse<Salle>>({
    queryKey: ['salles', page, size],
    queryFn: () => getSalles(page, size),
  });
}

export function useCreateSalle() {
  const qc = useQueryClient();
  return useMutation<Salle, Error, SalleRequest>({
    mutationFn: createSalle,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['salles'] }),
  });
}

export function useUpdateSalle() {
  const qc = useQueryClient();
  return useMutation<Salle, Error, { id: number; data: SalleRequest }>({
    mutationFn: ({ id, data }) => updateSalle(id, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['salles'] }),
  });
}

export function useDeleteSalle() {
  const qc = useQueryClient();
  return useMutation<void, Error, number>({
    mutationFn: deleteSalle,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['salles'] }),
  });
}
