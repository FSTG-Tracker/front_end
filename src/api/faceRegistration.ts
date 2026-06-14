import type {
  FaceModelStatus,
  FaceStudentInfo,
  FaceEnrollResponse,
  FaceRebuildResponse,
} from '../types';

const FACE_BASE = '/face-api';

async function faceRequest<T>(path: string, options: RequestInit = {}): Promise<T> {
  const response = await fetch(`${FACE_BASE}${path}`, options);
  const text = await response.text();
  const data = text ? JSON.parse(text) : null;
  if (!response.ok) {
    throw new Error(data?.detail ?? response.statusText);
  }
  return data as T;
}

export function getFaceStatus(): Promise<FaceModelStatus> {
  return faceRequest<FaceModelStatus>('/status');
}

export function getFaceStudents(): Promise<FaceStudentInfo[]> {
  return faceRequest<FaceStudentInfo[]>('/students');
}

export function enrollStudent(studentName: string, files: File[]): Promise<FaceEnrollResponse> {
  const form = new FormData();
  files.forEach((f) => form.append('images', f));
  return faceRequest<FaceEnrollResponse>(
    `/students/${encodeURIComponent(studentName)}/enroll`,
    { method: 'POST', body: form }
  );
}

export function deleteRegisteredStudent(studentName: string): Promise<void> {
  return faceRequest<void>(
    `/students/${encodeURIComponent(studentName)}`,
    { method: 'DELETE' }
  );
}

export function rebuildEmbeddings(): Promise<FaceRebuildResponse> {
  return faceRequest<FaceRebuildResponse>('/students/rebuild', { method: 'POST' });
}
