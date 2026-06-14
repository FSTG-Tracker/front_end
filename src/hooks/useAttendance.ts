import { useMutation, useQuery } from '@tanstack/react-query';
import {
  getAiHealth,
  scanClassroom,
  scanIndividual,
  getSeanceAttendanceStatus,
} from '../api/attendance';
import type {
  AttendanceScanResponse,
  ClassroomScanResponse,
  SeanceAttendanceStatusResponse,
  AiHealthResponse,
} from '../types';

export function useAiHealth() {
  return useQuery<AiHealthResponse>({
    queryKey: ['ai', 'health'],
    queryFn: getAiHealth,
    staleTime: 5000,
  });
}

export function useScanIndividual() {
  return useMutation<AttendanceScanResponse, Error, { seanceId: number; file: File }>({
    mutationFn: ({ seanceId, file }) => scanIndividual(seanceId, file),
  });
}

export function useScanClassroom() {
  return useMutation<ClassroomScanResponse, Error, { seanceId: number; file: File }>({
    mutationFn: ({ seanceId, file }) => scanClassroom(seanceId, file),
  });
}

export function useSeanceStatus(seanceId?: number) {
  return useQuery<SeanceAttendanceStatusResponse>({
    queryKey: ['seance', 'status', seanceId],
    queryFn: () => getSeanceAttendanceStatus(seanceId!),
    enabled: !!seanceId,
  });
}
