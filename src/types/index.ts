export type UserRole = 'ADMIN' | 'PROFESSEUR' | 'ETUDIANT';

export type StatutAbsence = 'PRESENT' | 'ABSENT' | 'JUSTIFIE';

export type TypeSalle = 'AMPHI' | 'COURS' | 'TD' | 'TP' | 'LABORATOIRE';

export interface AuthResponse {
  token: string;
  type: string;
  id: number;
  email: string;
  nom: string;
  prenom: string;
  role: UserRole;
}

export interface AuthUser {
  id: number;
  email: string;
  nom: string;
  prenom: string;
  role: UserRole;
  token: string;
}

export interface PageResponse<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  size: number;
  number: number;
}

export interface ErrorResponse {
  timestamp: string;
  status: number;
  error: string;
  details: string[];
  path: string;
}

// ─── University entities ─────────────────────────────────────────────────────

export interface Departement {
  id: number;
  nom: string;
}

export interface Filiere {
  id: number;
  nom: string;
  departementId?: number;
  departementNom?: string;
}

export interface Module {
  id: number;
  nom: string;
  filiereId?: number;
  filiereNom?: string;
  professeurId?: number;
  professeurNom?: string;
}

export interface Salle {
  id: number;
  nom: string;
  type: TypeSalle;
  capacite?: number;
}

export interface Etudiant {
  id: number;
  nom: string;
  prenom: string;
  email: string;
  cne: string;
  filiereId?: number;
  filiereNom?: string;
}

export interface Professeur {
  id: number;
  nom: string;
  prenom: string;
  email: string;
  departementId?: number;
  departementNom?: string;
}

// ─── Séances ─────────────────────────────────────────────────────────────────

export interface Seance {
  id: number;
  moduleId: number;
  moduleNom: string;
  professeurId: number;
  professeurNom: string;
  salleId: number;
  salleNom: string;
  filiereId?: number;
  filiereNom?: string;
  dateDebut: string;
  dateFin: string;
  active: boolean;
}

export interface SeanceRequest {
  moduleId: number;
  professeurId: number;
  salleId: number;
  dateDebut: string;
  dateFin: string;
  active?: boolean;
}

// ─── Absences ────────────────────────────────────────────────────────────────

export interface Absence {
  id: number;
  etudiantId: number;
  etudiantNom: string;
  etudiantPrenom: string;
  etudiantCne: string;
  seanceId: number;
  moduleNom: string;
  filiereNom: string;
  dateSeance: string;
  statut: StatutAbsence;
  justification?: string;
}

export interface AbsenceRequest {
  etudiantId: number;
  seanceId: number;
  statut: StatutAbsence;
}

// ─── IA / Attendance ──────────────────────────────────────────────────────────

export interface FaceRecognizeResponse {
  student_name: string;
  similarity: number;
  recognized: boolean;
}

export interface PresenceIAResponse {
  logId: number;
  statut: StatutAbsence;
  message: string;
}

export interface AttendanceScanResponse {
  recognition: FaceRecognizeResponse;
  presence: PresenceIAResponse | null;
  attendanceMarked: boolean;
  message: string;
}

export interface ClassroomScanResultItem {
  etudiantId?: number;
  nom?: string;
  prenom?: string;
  studentNameFromAi: string;
  similarity: number;
  recognized: boolean;
  attendanceMarked: boolean;
  statut?: StatutAbsence;
  message: string;
}

export interface ClassroomScanResponse {
  seanceId: number;
  filiereId: number;
  filiereNom: string;
  totalStudentsInClass: number;
  facesDetected: number;
  recognizedCount: number;
  markedPresentCount: number;
  alreadyPresentCount: number;
  results: ClassroomScanResultItem[];
  message: string;
}

export interface StudentAttendanceStatusItem {
  etudiantId: number;
  nom: string;
  prenom: string;
  cne: string;
  statut: StatutAbsence;
  scannedByAi: boolean;
  lastScanAt: string | null;
  lastConfidenceScore: number | null;
}

export interface SeanceAttendanceStatusResponse {
  seanceId: number;
  moduleNom: string;
  filiereId: number;
  filiereNom: string;
  totalStudents: number;
  presentCount: number;
  absentCount: number;
  justifieCount: number;
  students: StudentAttendanceStatusItem[];
}

export interface AiHealthResponse {
  aiServiceAvailable: boolean;
  status: 'UP' | 'DOWN';
}

// ─── Request types ────────────────────────────────────────────────────────────

export interface ProfesseurRequest {
  nom: string;
  prenom: string;
  email: string;
  password?: string;
  departementId?: number;
}

export interface EtudiantRequest {
  nom: string;
  prenom: string;
  email: string;
  password: string;
  cne: string;
  filiereId?: number;
}

export interface DepartementRequest {
  nom: string;
}

export interface FiliereRequest {
  nom: string;
  departementId?: number;
}

export interface ModuleRequest {
  nom: string;
  filiereId?: number;
  professeurId?: number;
}

export interface SalleRequest {
  nom: string;
  type: TypeSalle;
  capacite?: number;
}

export interface CsvImportResult {
  imported: number;
  notFound: string[];
  alreadyEnrolled: string[];
}

// ─── Face Registration ────────────────────────────────────────────────────────

export interface FaceModelStatus {
  model_loaded: boolean;
  students_count: number;
  recognition_threshold: number;
  model_name: string;
}

export interface FaceStudentInfo {
  name: string;
  image_count: number;
}

export interface FaceEnrollResponse {
  student_name: string;
  images_saved: number;
  total_images: number;
  embedding_updated: boolean;
}

export interface FaceRebuildResponse {
  rebuilt: number;
  students: string[];
}
