import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  createAbsence,
  deleteAbsence,
  getAbsences,
  getAbsencesByEtudiant,
  justifierAbsence,
  updateAbsence,
} from '../api/absences';
import type { Absence, AbsenceRequest, PageResponse } from '../types';

export function useAbsences(page = 0, size = 20) {
  return useQuery<PageResponse<Absence>>({
    queryKey: ['absences', page, size],
    queryFn: () => getAbsences(page, size),
  });
}

export function useAbsencesByEtudiant(etudiantId?: number) {
  return useQuery<Absence[]>({
    queryKey: ['absences', 'etudiant', etudiantId],
    queryFn: () => getAbsencesByEtudiant(etudiantId!),
    enabled: !!etudiantId,
  });
}

export function useCreateAbsence() {
  const qc = useQueryClient();
  return useMutation<Absence, Error, AbsenceRequest>({
    mutationFn: createAbsence,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['absences'] }),
  });
}

export function useUpdateAbsence() {
  const qc = useQueryClient();
  return useMutation<Absence, Error, { id: number; data: AbsenceRequest }>({
    mutationFn: ({ id, data }) => updateAbsence(id, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['absences'] }),
  });
}

export function useJustifierAbsence() {
  const qc = useQueryClient();
  return useMutation<Absence, Error, { id: number; justification: string }>({
    mutationFn: ({ id, justification }) => justifierAbsence(id, justification),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['absences'] }),
  });
}

export function useDeleteAbsence() {
  const qc = useQueryClient();
  return useMutation<void, Error, number>({
    mutationFn: deleteAbsence,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['absences'] }),
  });
}
