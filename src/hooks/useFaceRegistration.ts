import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  deleteRegisteredStudent,
  enrollStudent,
  getFaceStatus,
  getFaceStudents,
  rebuildEmbeddings,
} from '../api/faceRegistration';
import type { FaceEnrollResponse, FaceRebuildResponse } from '../types';

export function useFaceStatus() {
  return useQuery({
    queryKey: ['face-status'],
    queryFn: getFaceStatus,
    refetchInterval: 30_000,
    retry: false,
  });
}

export function useFaceStudents() {
  return useQuery({
    queryKey: ['face-students'],
    queryFn: getFaceStudents,
    retry: false,
  });
}

export function useEnrollStudent() {
  const qc = useQueryClient();
  return useMutation<FaceEnrollResponse, Error, { studentName: string; files: File[] }>({
    mutationFn: ({ studentName, files }) => enrollStudent(studentName, files),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['face-students'] });
      qc.invalidateQueries({ queryKey: ['face-status'] });
    },
  });
}

export function useDeleteRegisteredStudent() {
  const qc = useQueryClient();
  return useMutation<void, Error, string>({
    mutationFn: deleteRegisteredStudent,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['face-students'] });
      qc.invalidateQueries({ queryKey: ['face-status'] });
    },
  });
}

export function useRebuildEmbeddings() {
  const qc = useQueryClient();
  return useMutation<FaceRebuildResponse, Error, void>({
    mutationFn: rebuildEmbeddings,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['face-students'] });
      qc.invalidateQueries({ queryKey: ['face-status'] });
    },
  });
}
