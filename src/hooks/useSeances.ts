import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  createSeance,
  deleteSeance,
  getMyTimetable,
  getSeance,
  getSeances,
  getTimetable,
  updateSeance,
} from '../api/seances';
import type { PageResponse, Seance, SeanceRequest } from '../types';

export function useSeances(page = 0, size = 50) {
  return useQuery<PageResponse<Seance>>({
    queryKey: ['seances', page, size],
    queryFn: () => getSeances(page, size),
  });
}

export function useSeance(id: number) {
  return useQuery<Seance>({
    queryKey: ['seance', id],
    queryFn: () => getSeance(id),
    enabled: !!id,
  });
}

export function useCreateSeance() {
  const qc = useQueryClient();
  return useMutation<Seance, Error, SeanceRequest>({
    mutationFn: createSeance,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['seances'] }),
  });
}

export function useUpdateSeance() {
  const qc = useQueryClient();
  return useMutation<Seance, Error, { id: number; data: SeanceRequest }>({
    mutationFn: ({ id, data }) => updateSeance(id, data),
    onSuccess: (_, { id }) => {
      qc.invalidateQueries({ queryKey: ['seances'] });
      qc.invalidateQueries({ queryKey: ['seance', id] });
    },
  });
}

export function useDeleteSeance() {
  const qc = useQueryClient();
  return useMutation<void, Error, number>({
    mutationFn: deleteSeance,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['seances'] }),
  });
}

export function useTimetable(
  from: string | null,
  to: string | null,
  professeurId?: number | null,
  filiereId?: number | null
) {
  return useQuery<Seance[]>({
    queryKey: ['timetable', from, to, professeurId, filiereId],
    queryFn: () => getTimetable(from!, to!, professeurId, filiereId),
    enabled: !!from && !!to,
  });
}

export function useMyTimetable(from: string | null, to: string | null) {
  return useQuery<Seance[]>({
    queryKey: ['timetable-me', from, to],
    queryFn: () => getMyTimetable(from!, to!),
    enabled: !!from && !!to,
  });
}
