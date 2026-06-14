import { useState } from 'react';
import {
  BookOpen,
  Server,
  Shield,
  Users,
  GraduationCap,
  CalendarDays,
  UserCheck,
  Camera,
  Building2,
  ChevronDown,
  ExternalLink,
  Cpu,
  Lock,
  Globe,
  Code2,
  Layers,
} from 'lucide-react';

// ─── Types ────────────────────────────────────────────────────────────────────

type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
type Role = 'ADMIN' | 'PROFESSEUR' | 'ETUDIANT' | 'PUBLIC';

interface Endpoint {
  method: HttpMethod;
  path: string;
  description: string;
  roles: Role[];
  body?: string;
  response?: string;
}

interface EndpointGroup {
  id: string;
  label: string;
  icon: React.ReactNode;
  base: string;
  color: string;
  endpoints: Endpoint[];
}

interface FrontendRoute {
  path: string;
  page: string;
  roles: Role[];
  description: string;
}

// ─── Data ─────────────────────────────────────────────────────────────────────

const METHOD_STYLES: Record<HttpMethod, string> = {
  GET:    'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300',
  POST:   'bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300',
  PUT:    'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300',
  PATCH:  'bg-violet-100 text-violet-700 dark:bg-violet-900/40 dark:text-violet-300',
  DELETE: 'bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300',
};

const ROLE_STYLES: Record<Role, string> = {
  ADMIN:     'bg-primary-100 text-primary-700 dark:bg-primary-900/40 dark:text-primary-300',
  PROFESSEUR:'bg-uca-100 text-uca-700 dark:bg-uca-900/40 dark:text-uca-400',
  ETUDIANT:  'bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-300',
  PUBLIC:    'bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-300',
};

const ENDPOINT_GROUPS: EndpointGroup[] = [
  {
    id: 'auth',
    label: 'Authentification',
    icon: <Lock className="h-4 w-4" />,
    base: 'http://localhost:8086/api/auth',
    color: 'text-emerald-600 dark:text-emerald-400',
    endpoints: [
      {
        method: 'POST', path: '/login',
        description: 'Connexion utilisateur — retourne JWT + infos utilisateur',
        roles: ['PUBLIC'],
        body: '{ "email": "string", "password": "string" }',
        response: '{ "token": "JWT", "type": "Bearer", "id": number, "nom": "string", "prenom": "string", "email": "string", "role": "ADMIN|PROFESSEUR|ETUDIANT" }',
      },
      {
        method: 'POST', path: '/logout',
        description: 'Invalidation du token côté serveur (stateless — supprime côté client)',
        roles: ['ADMIN', 'PROFESSEUR', 'ETUDIANT'],
      },
      {
        method: 'GET', path: '/me',
        description: 'Retourne le profil de l\'utilisateur authentifié',
        roles: ['ADMIN', 'PROFESSEUR', 'ETUDIANT'],
        response: '{ "id", "nom", "prenom", "email", "role" }',
      },
    ],
  },
  {
    id: 'seances',
    label: 'Séances',
    icon: <CalendarDays className="h-4 w-4" />,
    base: 'http://localhost:8086/api/seances',
    color: 'text-blue-600 dark:text-blue-400',
    endpoints: [
      {
        method: 'GET', path: '?page=0&size=20',
        description: 'Liste paginée de toutes les séances',
        roles: ['ADMIN', 'PROFESSEUR'],
        response: 'Page<Seance>',
      },
      {
        method: 'GET', path: '/{id}',
        description: 'Détails d\'une séance',
        roles: ['ADMIN', 'PROFESSEUR'],
        response: 'Seance',
      },
      {
        method: 'GET', path: '/active',
        description: 'Séances actuellement actives',
        roles: ['ADMIN', 'PROFESSEUR'],
        response: 'List<Seance>',
      },
      {
        method: 'GET', path: '/professeur/{profId}',
        description: 'Séances d\'un professeur spécifique',
        roles: ['ADMIN', 'PROFESSEUR'],
        response: 'List<Seance>',
      },
      {
        method: 'POST', path: '/',
        description: 'Créer une nouvelle séance',
        roles: ['ADMIN', 'PROFESSEUR'],
        body: '{ "moduleId", "professeurId", "salleId", "dateDebut", "dateFin", "typeSeance" }',
        response: 'Seance',
      },
      {
        method: 'PUT', path: '/{id}',
        description: 'Modifier une séance existante',
        roles: ['ADMIN', 'PROFESSEUR'],
        body: 'SeanceRequest',
        response: 'Seance',
      },
      {
        method: 'DELETE', path: '/{id}',
        description: 'Supprimer une séance',
        roles: ['ADMIN'],
      },
    ],
  },
  {
    id: 'absences',
    label: 'Absences',
    icon: <UserCheck className="h-4 w-4" />,
    base: 'http://localhost:8086/api/absences',
    color: 'text-amber-600 dark:text-amber-400',
    endpoints: [
      {
        method: 'GET', path: '/',
        description: 'Toutes les absences (admin/prof) ou absences propres (étudiant)',
        roles: ['ADMIN', 'PROFESSEUR', 'ETUDIANT'],
        response: 'List<Absence>',
      },
      {
        method: 'GET', path: '/{id}',
        description: 'Détails d\'une absence',
        roles: ['ADMIN', 'PROFESSEUR', 'ETUDIANT'],
        response: 'Absence',
      },
      {
        method: 'GET', path: '/etudiant/{etudiantId}',
        description: 'Absences d\'un étudiant spécifique',
        roles: ['ADMIN', 'PROFESSEUR', 'ETUDIANT'],
        response: 'List<Absence>',
      },
      {
        method: 'GET', path: '/seance/{seanceId}',
        description: 'Absences d\'une séance',
        roles: ['ADMIN', 'PROFESSEUR'],
        response: 'List<Absence>',
      },
      {
        method: 'POST', path: '/',
        description: 'Créer une absence manuellement',
        roles: ['ADMIN', 'PROFESSEUR'],
        body: '{ "etudiantId", "seanceId", "statut": "ABSENT|PRESENT|JUSTIFIE" }',
        response: 'Absence',
      },
      {
        method: 'PUT', path: '/{id}',
        description: 'Modifier une absence',
        roles: ['ADMIN', 'PROFESSEUR'],
        body: 'AbsenceRequest',
        response: 'Absence',
      },
      {
        method: 'PATCH', path: '/{id}/justifier',
        description: 'Justifier une absence avec motif et pièce jointe',
        roles: ['ADMIN', 'PROFESSEUR', 'ETUDIANT'],
        body: '{ "motif": "string", "justificatif": "string" }',
        response: 'Absence',
      },
      {
        method: 'DELETE', path: '/{id}',
        description: 'Supprimer une absence',
        roles: ['ADMIN'],
      },
    ],
  },
  {
    id: 'etudiants',
    label: 'Étudiants',
    icon: <GraduationCap className="h-4 w-4" />,
    base: 'http://localhost:8086/api/etudiants',
    color: 'text-violet-600 dark:text-violet-400',
    endpoints: [
      {
        method: 'GET', path: '?page=0&size=20',
        description: 'Liste paginée des étudiants',
        roles: ['ADMIN', 'PROFESSEUR'],
        response: 'Page<Etudiant>',
      },
      {
        method: 'GET', path: '/{id}',
        description: 'Profil d\'un étudiant',
        roles: ['ADMIN', 'PROFESSEUR', 'ETUDIANT'],
        response: 'Etudiant',
      },
      {
        method: 'GET', path: '/filiere/{filiereId}',
        description: 'Étudiants d\'une filière',
        roles: ['ADMIN', 'PROFESSEUR'],
        response: 'List<Etudiant>',
      },
      {
        method: 'POST', path: '/',
        description: 'Inscrire un étudiant',
        roles: ['ADMIN'],
        body: '{ "nom", "prenom", "email", "cne", "filiereId", "password" }',
        response: 'Etudiant',
      },
      {
        method: 'PUT', path: '/{id}',
        description: 'Modifier un étudiant',
        roles: ['ADMIN'],
        body: 'EtudiantRequest',
        response: 'Etudiant',
      },
      {
        method: 'DELETE', path: '/{id}',
        description: 'Supprimer un étudiant',
        roles: ['ADMIN'],
      },
    ],
  },
  {
    id: 'professeurs',
    label: 'Professeurs',
    icon: <Users className="h-4 w-4" />,
    base: 'http://localhost:8086/api/professeurs',
    color: 'text-primary-600 dark:text-primary-400',
    endpoints: [
      {
        method: 'GET', path: '?page=0&size=20',
        description: 'Liste paginée des professeurs',
        roles: ['ADMIN'],
        response: 'Page<Professeur>',
      },
      {
        method: 'GET', path: '/{id}',
        description: 'Profil d\'un professeur',
        roles: ['ADMIN', 'PROFESSEUR'],
        response: 'Professeur',
      },
      {
        method: 'POST', path: '/',
        description: 'Créer un compte professeur',
        roles: ['ADMIN'],
        body: '{ "nom", "prenom", "email", "specialite", "departementId", "password" }',
        response: 'Professeur',
      },
      {
        method: 'PUT', path: '/{id}',
        description: 'Modifier un professeur',
        roles: ['ADMIN'],
        body: 'ProfesseurRequest',
        response: 'Professeur',
      },
      {
        method: 'DELETE', path: '/{id}',
        description: 'Supprimer un professeur',
        roles: ['ADMIN'],
      },
    ],
  },
  {
    id: 'university',
    label: 'Structure universitaire',
    icon: <Building2 className="h-4 w-4" />,
    base: 'http://localhost:8086/api',
    color: 'text-uca-600 dark:text-uca-400',
    endpoints: [
      { method: 'GET',    path: '/departements',       description: 'Liste tous les départements',             roles: ['ADMIN'] },
      { method: 'POST',   path: '/departements',       description: 'Créer un département',                    roles: ['ADMIN'], body: '{ "nom", "code" }' },
      { method: 'PUT',    path: '/departements/{id}',  description: 'Modifier un département',                 roles: ['ADMIN'] },
      { method: 'DELETE', path: '/departements/{id}',  description: 'Supprimer un département',                roles: ['ADMIN'] },
      { method: 'GET',    path: '/filieres',           description: 'Liste toutes les filières',               roles: ['ADMIN', 'PROFESSEUR'] },
      { method: 'POST',   path: '/filieres',           description: 'Créer une filière',                       roles: ['ADMIN'], body: '{ "nom", "code", "departementId" }' },
      { method: 'PUT',    path: '/filieres/{id}',      description: 'Modifier une filière',                    roles: ['ADMIN'] },
      { method: 'DELETE', path: '/filieres/{id}',      description: 'Supprimer une filière',                   roles: ['ADMIN'] },
      { method: 'GET',    path: '/modules',            description: 'Liste tous les modules',                  roles: ['ADMIN', 'PROFESSEUR'] },
      { method: 'POST',   path: '/modules',            description: 'Créer un module',                         roles: ['ADMIN'], body: '{ "nom", "code", "filiereId", "professeurId" }' },
      { method: 'PUT',    path: '/modules/{id}',       description: 'Modifier un module',                      roles: ['ADMIN'] },
      { method: 'DELETE', path: '/modules/{id}',       description: 'Supprimer un module',                     roles: ['ADMIN'] },
      { method: 'GET',    path: '/salles',             description: 'Liste toutes les salles',                 roles: ['ADMIN', 'PROFESSEUR'] },
      { method: 'POST',   path: '/salles',             description: 'Créer une salle',                         roles: ['ADMIN'], body: '{ "nom", "capacite", "typeSalle" }' },
      { method: 'PUT',    path: '/salles/{id}',        description: 'Modifier une salle',                      roles: ['ADMIN'] },
      { method: 'DELETE', path: '/salles/{id}',        description: 'Supprimer une salle',                     roles: ['ADMIN'] },
    ],
  },
  {
    id: 'ai',
    label: 'Scan IA (FastAPI)',
    icon: <Camera className="h-4 w-4" />,
    base: 'http://localhost:8000',
    color: 'text-rose-600 dark:text-rose-400',
    endpoints: [
      {
        method: 'GET', path: '/health',
        description: 'Statut du service FastAPI / InsightFace',
        roles: ['PUBLIC'],
        response: '{ "status": "UP", "model": "buffalo_l", "faces_in_db": number }',
      },
      {
        method: 'POST', path: '/api/attendance/scan',
        description: 'Scan facial individuel — identifie un étudiant et marque sa présence',
        roles: ['ADMIN', 'PROFESSEUR'],
        body: 'multipart/form-data: file (image), seance_id',
        response: '{ "attendanceMarked", "message", "recognition": { "student_name", "similarity", "recognized" } }',
      },
      {
        method: 'POST', path: '/api/attendance/scan/classroom',
        description: 'Scan classe entière — détecte tous les visages et marque les présences',
        roles: ['ADMIN', 'PROFESSEUR'],
        body: 'multipart/form-data: file (image), seance_id',
        response: '{ "facesDetected", "recognizedCount", "markedPresentCount", "alreadyPresentCount", "filiereNom", "results": [...] }',
      },
      {
        method: 'GET', path: '/api/attendance/status/{seance_id}',
        description: 'Statut de présence complet d\'une séance (délégué depuis Spring Boot)',
        roles: ['ADMIN', 'PROFESSEUR'],
        response: '{ "totalStudents", "presentCount", "absentCount", "justifieCount", "students": [...] }',
      },
    ],
  },
];

const FRONTEND_ROUTES: FrontendRoute[] = [
  { path: '/login',              page: 'LoginPage',              roles: ['PUBLIC'],                  description: 'Connexion — split-screen avec comptes de test' },
  { path: '/',                   page: 'DashboardPage',          roles: ['ADMIN','PROFESSEUR','ETUDIANT'], description: 'Tableau de bord adapté au rôle (graphiques admin, actions prof, résumé étudiant)' },
  { path: '/seances',            page: 'SeancesPage',            roles: ['ADMIN','PROFESSEUR'],      description: 'CRUD séances avec filtres, pagination et modale création/édition' },
  { path: '/absences',           page: 'AbsencesPage',           roles: ['ADMIN','PROFESSEUR','ETUDIANT'], description: 'Gestion des absences — justification, filtres, export CSV' },
  { path: '/attendance',         page: 'AttendancePage',         roles: ['ADMIN','PROFESSEUR'],      description: 'Scan IA par fichier image — mode individuel, classe, ou caméra inline' },
  { path: '/attendance/camera',  page: 'CameraScanPage',         roles: ['ADMIN','PROFESSEUR'],      description: 'Scan temps réel via webcam — scan manuel ou automatique (interval)' },
  { path: '/attendance/status',  page: 'AttendanceStatusPage',   roles: ['ADMIN','PROFESSEUR'],      description: 'Statut de présence d\'une séance — tableau, barres de confiance, export CSV' },
  { path: '/management',         page: 'UniversityManagementPage', roles: ['ADMIN'],                 description: '6 onglets : Étudiants, Professeurs, Filières, Départements, Modules, Salles' },
  { path: '/docs',               page: 'DocsPage',               roles: ['ADMIN'],                   description: 'Cette page — documentation des endpoints et routes' },
];

// ─── Components ───────────────────────────────────────────────────────────────

function MethodBadge({ method }: { method: HttpMethod }) {
  return (
    <span className={`inline-block min-w-[56px] rounded-md px-1.5 py-0.5 text-center text-xs font-bold font-mono ${METHOD_STYLES[method]}`}>
      {method}
    </span>
  );
}

function RoleBadge({ role }: { role: Role }) {
  return (
    <span className={`rounded-md px-1.5 py-0.5 text-xs font-medium ${ROLE_STYLES[role]}`}>
      {role}
    </span>
  );
}

function EndpointRow({ ep }: { ep: Endpoint }) {
  const [open, setOpen] = useState(false);
  const hasDetails = ep.body || ep.response;

  return (
    <div className="border-b border-slate-100 last:border-0 dark:border-slate-700/50">
      <button
        type="button"
        onClick={() => hasDetails && setOpen((v) => !v)}
        className={`w-full px-4 py-3 text-left transition-colors ${
          hasDetails ? 'hover:bg-slate-50 dark:hover:bg-slate-800/50 cursor-pointer' : 'cursor-default'
        }`}
      >
        <div className="flex flex-wrap items-center gap-2">
          <MethodBadge method={ep.method} />
          <code className="font-mono text-sm text-slate-800 dark:text-slate-200">{ep.path}</code>
          <span className="ml-1 flex-1 text-sm text-slate-500 dark:text-slate-400">{ep.description}</span>
          <div className="flex flex-wrap gap-1">
            {ep.roles.map((r) => <RoleBadge key={r} role={r} />)}
          </div>
          {hasDetails && (
            <ChevronDown className={`h-3.5 w-3.5 shrink-0 text-slate-400 transition-transform ${open ? 'rotate-180' : ''}`} />
          )}
        </div>
      </button>

      {open && hasDetails && (
        <div className="border-t border-slate-100 bg-slate-50 px-4 py-3 dark:border-slate-700/50 dark:bg-slate-900/40">
          <div className="grid gap-3 sm:grid-cols-2">
            {ep.body && (
              <div>
                <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-slate-500">Corps de la requête</p>
                <pre className="overflow-x-auto rounded-lg border border-slate-200 bg-white p-3 font-mono text-xs text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300">{ep.body}</pre>
              </div>
            )}
            {ep.response && (
              <div>
                <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-slate-500">Réponse</p>
                <pre className="overflow-x-auto rounded-lg border border-slate-200 bg-white p-3 font-mono text-xs text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300">{ep.response}</pre>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function EndpointGroupCard({ group }: { group: EndpointGroup }) {
  const [open, setOpen] = useState(true);

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-800">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center justify-between gap-3 px-5 py-4 text-left transition-colors hover:bg-slate-50 dark:hover:bg-slate-700/50"
      >
        <div className="flex items-center gap-3">
          <div className={`flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100 dark:bg-slate-700 ${group.color}`}>
            {group.icon}
          </div>
          <div>
            <p className="font-semibold text-slate-900 dark:text-slate-100">{group.label}</p>
            <p className="font-mono text-xs text-slate-400">{group.base}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600 dark:bg-slate-700 dark:text-slate-300">
            {group.endpoints.length} endpoints
          </span>
          <ChevronDown className={`h-4 w-4 text-slate-400 transition-transform ${open ? 'rotate-180' : ''}`} />
        </div>
      </button>

      {open && (
        <div className="border-t border-slate-200 dark:border-slate-700">
          {group.endpoints.map((ep, i) => <EndpointRow key={i} ep={ep} />)}
        </div>
      )}
    </div>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export function DocsPage() {
  const [activeTab, setActiveTab] = useState<'api' | 'routes' | 'arch'>('api');

  const totalEndpoints = ENDPOINT_GROUPS.reduce((acc, g) => acc + g.endpoints.length, 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2 className="page-title flex items-center gap-2">
            <BookOpen className="h-6 w-6 text-primary-600 dark:text-primary-400" />
            Documentation FSTracker
          </h2>
          <p className="page-subtitle">Référence des endpoints API, routes frontend et architecture système</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700 dark:border-emerald-800/50 dark:bg-emerald-900/20 dark:text-emerald-400">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500" />
            Spring Boot :8086
          </div>
          <div className="flex items-center gap-1.5 rounded-full border border-rose-200 bg-rose-50 px-3 py-1 text-xs font-medium text-rose-700 dark:border-rose-800/50 dark:bg-rose-900/20 dark:text-rose-400">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-rose-500" />
            FastAPI :8000
          </div>
        </div>
      </div>

      {/* Stats bar */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          { icon: <Server className="h-4 w-4" />,   label: 'Endpoints API',    value: totalEndpoints,                    color: 'text-primary-600 dark:text-primary-400' },
          { icon: <Globe className="h-4 w-4" />,    label: 'Routes frontend',  value: FRONTEND_ROUTES.length,            color: 'text-uca-600 dark:text-uca-400' },
          { icon: <Shield className="h-4 w-4" />,   label: 'Groupes d\'accès', value: 3,                                 color: 'text-emerald-600 dark:text-emerald-400' },
          { icon: <Cpu className="h-4 w-4" />,      label: 'Services',         value: 2,                                 color: 'text-rose-600 dark:text-rose-400' },
        ].map((s, i) => (
          <div key={i} className="card flex items-center gap-3">
            <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-100 dark:bg-slate-700 ${s.color}`}>
              {s.icon}
            </div>
            <div>
              <p className={`text-xl font-bold ${s.color}`}>{s.value}</p>
              <p className="text-xs text-slate-500">{s.label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="flex gap-1 rounded-xl border border-slate-200 bg-white p-1 dark:border-slate-700 dark:bg-slate-800 w-fit">
        {([
          { id: 'api',    label: 'Endpoints API',   icon: <Server className="h-4 w-4" /> },
          { id: 'routes', label: 'Routes frontend', icon: <Globe className="h-4 w-4" /> },
          { id: 'arch',   label: 'Architecture',    icon: <Layers className="h-4 w-4" /> },
        ] as const).map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setActiveTab(t.id)}
            className={`flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-all ${
              activeTab === t.id
                ? 'bg-primary-600 text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
            }`}
          >
            {t.icon}
            {t.label}
          </button>
        ))}
      </div>

      {/* ── Tab: API Endpoints ─────────────────────────────────────────────────── */}
      {activeTab === 'api' && (
        <div className="space-y-4">
          <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm dark:border-slate-700 dark:bg-slate-800/50">
            <Shield className="h-4 w-4 shrink-0 text-primary-600 dark:text-primary-400" />
            <span className="text-slate-600 dark:text-slate-300">
              Tous les endpoints protégés requièrent le header{' '}
              <code className="rounded bg-slate-200 px-1.5 py-0.5 text-xs font-mono dark:bg-slate-700">
                Authorization: Bearer &lt;JWT&gt;
              </code>
            </span>
          </div>

          {ENDPOINT_GROUPS.map((g) => <EndpointGroupCard key={g.id} group={g} />)}
        </div>
      )}

      {/* ── Tab: Routes frontend ──────────────────────────────────────────────── */}
      {activeTab === 'routes' && (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-800">
          <div className="border-b border-slate-200 px-5 py-3 dark:border-slate-700">
            <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">
              Routes React Router v7 — toutes sous <code className="font-mono text-xs">/</code> sauf <code className="font-mono text-xs">/login</code>
            </p>
          </div>
          <div className="table-wrapper">
            <table className="table">
              <thead>
                <tr>
                  <th>Chemin</th>
                  <th>Composant</th>
                  <th>Accès</th>
                  <th>Description</th>
                </tr>
              </thead>
              <tbody>
                {FRONTEND_ROUTES.map((r) => (
                  <tr key={r.path}>
                    <td>
                      <code className="font-mono text-sm text-primary-700 dark:text-primary-300">{r.path}</code>
                    </td>
                    <td>
                      <div className="flex items-center gap-1.5">
                        <Code2 className="h-3.5 w-3.5 text-slate-400" />
                        <span className="text-sm font-medium text-slate-700 dark:text-slate-300">{r.page}</span>
                      </div>
                    </td>
                    <td>
                      <div className="flex flex-wrap gap-1">
                        {r.roles.map((role) => <RoleBadge key={role} role={role} />)}
                      </div>
                    </td>
                    <td className="text-sm text-slate-500 dark:text-slate-400">{r.description}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ── Tab: Architecture ─────────────────────────────────────────────────── */}
      {activeTab === 'arch' && (
        <div className="space-y-4">
          {/* Stack */}
          <div className="card">
            <h3 className="mb-4 font-semibold text-slate-900 dark:text-slate-100">Stack technique</h3>
            <div className="grid gap-3 sm:grid-cols-3">
              {[
                {
                  title: 'Frontend',
                  color: 'border-primary-200 bg-primary-50 dark:border-primary-800/40 dark:bg-primary-900/10',
                  titleColor: 'text-primary-700 dark:text-primary-300',
                  items: [
                    'React 19 + Vite 6',
                    'TypeScript strict',
                    'Tailwind CSS 3 (dark mode)',
                    'TanStack Query v5',
                    'React Router v7',
                    'Recharts + Framer Motion',
                    'Lucide React icons',
                  ],
                },
                {
                  title: 'Backend — Spring Boot',
                  color: 'border-emerald-200 bg-emerald-50 dark:border-emerald-800/40 dark:bg-emerald-900/10',
                  titleColor: 'text-emerald-700 dark:text-emerald-300',
                  items: [
                    'Spring Boot 3 (port 8086)',
                    'Spring Security + JWT',
                    'Spring Data JPA',
                    'PostgreSQL',
                    'REST API JSON',
                    'BCrypt password hashing',
                    'CORS configuré pour :5173',
                  ],
                },
                {
                  title: 'IA — FastAPI',
                  color: 'border-rose-200 bg-rose-50 dark:border-rose-800/40 dark:bg-rose-900/10',
                  titleColor: 'text-rose-700 dark:text-rose-300',
                  items: [
                    'FastAPI (port 8000)',
                    'InsightFace buffalo_l',
                    'OpenCV pour détection',
                    'NumPy embeddings',
                    'Base de données faciale locale',
                    'Multipart upload',
                    '/health endpoint',
                  ],
                },
              ].map((s) => (
                <div key={s.title} className={`rounded-xl border p-4 ${s.color}`}>
                  <p className={`mb-3 font-semibold ${s.titleColor}`}>{s.title}</p>
                  <ul className="space-y-1">
                    {s.items.map((item) => (
                      <li key={item} className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400">
                        <span className="h-1 w-1 rounded-full bg-current opacity-50 shrink-0" />
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>

          {/* Data flow */}
          <div className="card">
            <h3 className="mb-4 font-semibold text-slate-900 dark:text-slate-100">Flux de données — Scan IA</h3>
            <div className="space-y-2">
              {[
                { step: '1', label: 'Capture',       desc: 'Webcam (useCamera) ou upload fichier image',                   color: 'bg-primary-600' },
                { step: '2', label: 'Envoi',          desc: 'POST multipart/form-data → FastAPI :8000 avec seance_id',      color: 'bg-uca-600' },
                { step: '3', label: 'Détection',      desc: 'InsightFace détecte et encode les visages de l\'image',        color: 'bg-rose-600' },
                { step: '4', label: 'Reconnaissance', desc: 'Comparaison cosine similarity avec la base faciale étudiants', color: 'bg-violet-600' },
                { step: '5', label: 'Marquage',       desc: 'FastAPI appelle Spring Boot pour créer/mettre à jour Absence', color: 'bg-emerald-600' },
                { step: '6', label: 'Réponse',        desc: 'JSON avec nom étudiant, similarité, statut marqué/non',        color: 'bg-slate-600' },
              ].map((s) => (
                <div key={s.step} className="flex items-start gap-3">
                  <div className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white ${s.color}`}>
                    {s.step}
                  </div>
                  <div className="flex-1 rounded-lg border border-slate-100 bg-slate-50 px-3 py-2 dark:border-slate-700 dark:bg-slate-900/40">
                    <span className="font-medium text-slate-800 dark:text-slate-200">{s.label} — </span>
                    <span className="text-sm text-slate-500 dark:text-slate-400">{s.desc}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Auth flow */}
          <div className="card">
            <h3 className="mb-4 font-semibold text-slate-900 dark:text-slate-100">Authentification JWT</h3>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-xl bg-slate-50 p-4 dark:bg-slate-900/40">
                <p className="mb-2 text-sm font-semibold text-slate-700 dark:text-slate-300">Stockage token</p>
                <ul className="space-y-1.5 text-sm text-slate-600 dark:text-slate-400">
                  <li className="flex gap-2"><span className="text-emerald-500">✓</span> <strong>localStorage</strong> si "Se souvenir de moi" coché</li>
                  <li className="flex gap-2"><span className="text-amber-500">~</span> <strong>sessionStorage</strong> sinon (session tab uniquement)</li>
                  <li className="flex gap-2"><span className="text-primary-500">→</span> Header <code className="font-mono text-xs">Authorization: Bearer TOKEN</code></li>
                </ul>
              </div>
              <div className="rounded-xl bg-slate-50 p-4 dark:bg-slate-900/40">
                <p className="mb-2 text-sm font-semibold text-slate-700 dark:text-slate-300">Protection des routes</p>
                <ul className="space-y-1.5 text-sm text-slate-600 dark:text-slate-400">
                  <li className="flex gap-2"><span className="text-primary-500">→</span> <code className="font-mono text-xs">ProtectedRoute</code> vérifie le token</li>
                  <li className="flex gap-2"><span className="text-primary-500">→</span> <code className="font-mono text-xs">ProtectedRoute roles=[...]</code> vérifie le rôle</li>
                  <li className="flex gap-2"><span className="text-rose-500">✗</span> Redirect <code className="font-mono text-xs">/login</code> si non authentifié</li>
                  <li className="flex gap-2"><span className="text-rose-500">✗</span> Redirect <code className="font-mono text-xs">/</code> si rôle insuffisant</li>
                </ul>
              </div>
            </div>
          </div>

          {/* Hooks reference */}
          <div className="card">
            <h3 className="mb-4 font-semibold text-slate-900 dark:text-slate-100">Hooks personnalisés</h3>
            <div className="table-wrapper">
              <table className="table">
                <thead>
                  <tr>
                    <th>Hook</th>
                    <th>Fichier</th>
                    <th>Description</th>
                  </tr>
                </thead>
                <tbody>
                  {[
                    { hook: 'useAuth()',              file: 'context/AuthContext.tsx',   desc: 'login, logout, user, isAuthenticated, hasRole()' },
                    { hook: 'useTheme()',             file: 'hooks/useTheme.ts',         desc: 'theme (light/dark), toggle, setTheme' },
                    { hook: 'useCamera()',            file: 'hooks/useCamera.ts',        desc: 'videoRef, state, startCamera, stopCamera, captureFrame' },
                    { hook: 'useSeances()',           file: 'hooks/useSeances.ts',       desc: 'Liste paginée + CRUD mutations séances' },
                    { hook: 'useAbsences()',          file: 'hooks/useAbsences.ts',      desc: 'Liste absences + mutations (justifier, CRUD)' },
                    { hook: 'useUniversity*()',       file: 'hooks/useUniversity.ts',    desc: 'CRUD hooks pour les 6 entités universitaires' },
                    { hook: 'useAiHealth()',          file: 'hooks/useAttendance.ts',    desc: 'Statut FastAPI — polling toutes les 5s' },
                    { hook: 'useScanIndividual()',    file: 'hooks/useAttendance.ts',    desc: 'Mutation POST /api/attendance/scan' },
                    { hook: 'useScanClassroom()',     file: 'hooks/useAttendance.ts',    desc: 'Mutation POST /api/attendance/scan/classroom' },
                    { hook: 'useSeanceStatus(id)',    file: 'hooks/useAttendance.ts',    desc: 'Query GET /api/attendance/status/{id}' },
                  ].map((r) => (
                    <tr key={r.hook}>
                      <td><code className="font-mono text-xs text-primary-700 dark:text-primary-300">{r.hook}</code></td>
                      <td><code className="font-mono text-xs text-slate-500">{r.file}</code></td>
                      <td className="text-sm text-slate-500 dark:text-slate-400">{r.desc}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Footer note */}
          <div className="flex items-center gap-3 rounded-xl border border-primary-200 bg-primary-50 p-4 text-sm dark:border-primary-800/40 dark:bg-primary-900/10">
            <ExternalLink className="h-4 w-4 shrink-0 text-primary-600 dark:text-primary-400" />
            <span className="text-slate-600 dark:text-slate-300">
              Le code source complet est disponible dans{' '}
              <code className="rounded bg-primary-100 px-1.5 font-mono text-xs dark:bg-primary-900/40">/home/simo/Documents/FSTracker1/</code>
              — backend Spring Boot dans <code className="rounded bg-primary-100 px-1.5 font-mono text-xs dark:bg-primary-900/40">/backend/</code>,
              FastAPI dans <code className="rounded bg-primary-100 px-1.5 font-mono text-xs dark:bg-primary-900/40">/ai/</code>,
              frontend dans <code className="rounded bg-primary-100 px-1.5 font-mono text-xs dark:bg-primary-900/40">/frontend/src/</code>.
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
