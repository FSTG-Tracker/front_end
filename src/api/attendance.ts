import { apiRequest, apiUpload } from './client';
import type {
  AiHealthResponse,
  AttendanceScanResponse,
  ClassroomScanResponse,
  SeanceAttendanceStatusResponse,
} from '../types';

export function getAiHealth(): Promise<AiHealthResponse> {
  return apiRequest<AiHealthResponse>('/api/attendance/ai/health');
}

export function scanIndividual(
  seanceId: number,
  image: File
): Promise<AttendanceScanResponse> {
  const form = new FormData();
  form.append('seanceId', String(seanceId));
  form.append('image', image);
  return apiUpload<AttendanceScanResponse>('/api/attendance/scan', form);
}

export function scanClassroom(
  seanceId: number,
  image: File
): Promise<ClassroomScanResponse> {
  const form = new FormData();
  form.append('seanceId', String(seanceId));
  form.append('image', image);
  return apiUpload<ClassroomScanResponse>('/api/attendance/scan/classroom', form);
}

export function getSeanceAttendanceStatus(
  seanceId: number
): Promise<SeanceAttendanceStatusResponse> {
  return apiRequest<SeanceAttendanceStatusResponse>(
    `/api/attendance/seance/${seanceId}/status`
  );
}
