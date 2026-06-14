import { Link } from 'react-router-dom';
import {
  Users,
  GraduationCap,
  CalendarDays,
  UserCheck,
  Scan,
  TrendingUp,
  AlertCircle,
  CheckCircle2,
  XCircle,
  ArrowRight,
  BookOpen,
  Building2,
  Wifi,
  WifiOff,
  Camera,
} from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';
import { useAuth } from '../context/AuthContext';
import { useAiHealth } from '../hooks/useAttendance';
import { useSeances } from '../hooks/useSeances';
import { useAbsences, useAbsencesByEtudiant } from '../hooks/useAbsences';
import { useEtudiants, useProfesseurs } from '../hooks/useUniversity';
import type { StatutAbsence } from '../types';

// ─── Shared badge ─────────────────────────────────────────────────────────────

function StatusBadgeSmall({ statut }: { statut: StatutAbsence }) {
  if (statut === 'PRESENT') return <span className="badge-success">Présent</span>;
  if (statut === 'JUSTIFIE') return <span className="badge-warning">Justifié</span>;
  return <span className="badge-danger">Absent</span>;
}

// ─── Shared stat card ─────────────────────────────────────────────────────────

function StatCard({
  label,
  value,
  icon,
  color = 'primary',
  linkTo,
  loading,
}: {
  label: string;
  value: string | number;
  icon: React.ReactNode;
  color?: 'primary' | 'success' | 'warning' | 'danger' | 'neutral';
  linkTo?: string;
  loading?: boolean;
}) {
  const colorMap = {
    primary: 'bg-primary-50 text-primary-600 dark:bg-primary-900/30 dark:text-primary-400',
    success: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400',
    warning: 'bg-amber-50 text-amber-600 dark:bg-amber-900/30 dark:text-amber-400',
    danger: 'bg-red-50 text-red-600 dark:bg-red-900/30 dark:text-red-400',
    neutral: 'bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-300',
  };

  const inner = (
    <div className="card-hover flex items-start gap-4">
      <div className={`rounded-xl p-3 ${colorMap[color]}`}>{icon}</div>
      <div className="min-w-0 flex-1">
        <p className="text-sm text-slate-500 dark:text-slate-400">{label}</p>
        <p className="mt-0.5 text-2xl font-bold text-slate-900 dark:text-slate-100">
          {loading ? (
            <span className="inline-block h-6 w-16 animate-pulse rounded bg-slate-200 dark:bg-slate-700" />
          ) : (
            value
          )}
        </p>
      </div>
      {linkTo && <ArrowRight className="h-4 w-4 shrink-0 text-slate-400" />}
    </div>
  );

  if (linkTo) return <Link to={linkTo} className="block">{inner}</Link>;
  return inner;
}

// ─── Skeleton loader ──────────────────────────────────────────────────────────

function SkeletonList({ count = 3 }: { count?: number }) {
  return (
    <div className="space-y-2">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="h-12 animate-pulse rounded-lg bg-slate-100 dark:bg-slate-700" />
      ))}
    </div>
  );
}

// ─── Admin Dashboard ──────────────────────────────────────────────────────────

function AdminDashboard() {
  const etudiantsQ = useEtudiants(0, 1);
  const professeursQ = useProfesseurs(0, 1);
  const seancesQ = useSeances(0, 5);
  const absencesQ = useAbsences(0, 5);
  const aiQ = useAiHealth();

  const totalEtudiants = etudiantsQ.data?.totalElements ?? 0;
  const totalProfesseurs = professeursQ.data?.totalElements ?? 0;
  const totalSeances = seancesQ.data?.totalElements ?? 0;
  const totalAbsences = absencesQ.data?.totalElements ?? 0;
  const aiUp = aiQ.data?.status === 'UP';

  const latestSeances = seancesQ.data?.content ?? [];
  const latestAbsences = absencesQ.data?.content ?? [];

  const absenceChartData = [
    { month: 'Jan', present: 88, absent: 12, justifie: 5 },
    { month: 'Fév', present: 91, absent: 9, justifie: 3 },
    { month: 'Mar', present: 85, absent: 15, justifie: 7 },
    { month: 'Avr', present: 92, absent: 8, justifie: 4 },
    { month: 'Mai', present: 89, absent: 11, justifie: 6 },
    { month: 'Jun', present: 93, absent: 7, justifie: 2 },
  ];

  const pieData = [
    { name: 'Présents', value: 78, color: '#10B981' },
    { name: 'Absents', value: 15, color: '#EF4444' },
    { name: 'Justifiés', value: 7, color: '#F59E0B' },
  ];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="page-title">Tableau de bord</h2>
          <p className="page-subtitle">Vue d'ensemble de la plateforme FSTracker</p>
        </div>
        <div
          className={`flex items-center gap-2 rounded-full border px-4 py-1.5 text-sm font-medium ${
            aiQ.isLoading
              ? 'border-slate-200 bg-slate-50 text-slate-500 dark:border-slate-700 dark:bg-slate-800'
              : aiUp
                ? 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-800/50 dark:bg-emerald-900/20 dark:text-emerald-400'
                : 'border-red-200 bg-red-50 text-red-700 dark:border-red-800/50 dark:bg-red-900/20 dark:text-red-400'
          }`}
        >
          {aiUp ? <Wifi className="h-3.5 w-3.5" /> : <WifiOff className="h-3.5 w-3.5" />}
          Service IA {aiQ.isLoading ? '…' : aiUp ? 'opérationnel' : 'hors ligne'}
        </div>
      </div>

      {/* AI alert */}
      {!aiQ.isLoading && !aiUp && (
        <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800 dark:border-amber-800/50 dark:bg-amber-900/20 dark:text-amber-300">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <div>
            <p className="font-medium">Microservice IA indisponible</p>
            <p className="mt-0.5 text-amber-700 dark:text-amber-400">
              Démarrez FastAPI :{' '}
              <code className="rounded bg-amber-100 px-1 text-xs dark:bg-amber-900/40">
                cd Face-Recognition && uvicorn api:app --port 8000
              </code>
            </p>
          </div>
        </div>
      )}

      {/* Stat cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Étudiants" value={totalEtudiants} icon={<GraduationCap className="h-5 w-5" />}
          color="primary" linkTo="/management" loading={etudiantsQ.isLoading} />
        <StatCard label="Professeurs" value={totalProfesseurs} icon={<Users className="h-5 w-5" />}
          color="success" linkTo="/management" loading={professeursQ.isLoading} />
        <StatCard label="Séances" value={totalSeances} icon={<CalendarDays className="h-5 w-5" />}
          color="warning" linkTo="/seances" loading={seancesQ.isLoading} />
        <StatCard label="Absences enregistrées" value={totalAbsences} icon={<UserCheck className="h-5 w-5" />}
          color="danger" linkTo="/absences" loading={absencesQ.isLoading} />
      </div>

      {/* Charts */}
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="card lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="font-semibold text-slate-900 dark:text-slate-100">Évolution des présences</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">6 derniers mois</p>
            </div>
            <TrendingUp className="h-4 w-4 text-slate-400" />
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={absenceChartData} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="gradPresent" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10B981" stopOpacity={0.2} />
                  <stop offset="95%" stopColor="#10B981" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="gradAbsent" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#EF4444" stopOpacity={0.2} />
                  <stop offset="95%" stopColor="#EF4444" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
              <XAxis dataKey="month" tick={{ fontSize: 12 }} tickLine={false} axisLine={false} />
              <YAxis tick={{ fontSize: 12 }} tickLine={false} axisLine={false} />
              <Tooltip contentStyle={{ borderRadius: '0.5rem', border: '1px solid #E2E8F0', fontSize: '0.75rem' }} />
              <Area type="monotone" dataKey="present" name="Présents" stroke="#10B981" fill="url(#gradPresent)" strokeWidth={2} />
              <Area type="monotone" dataKey="absent" name="Absents" stroke="#EF4444" fill="url(#gradAbsent)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="card">
          <div className="mb-4">
            <h3 className="font-semibold text-slate-900 dark:text-slate-100">Taux global</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">Répartition des statuts</p>
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie data={pieData} cx="50%" cy="50%" innerRadius={55} outerRadius={80} paddingAngle={3} dataKey="value">
                {pieData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
              </Pie>
              <Tooltip formatter={(v) => `${v}%`} />
              <Legend iconType="circle" iconSize={8}
                formatter={(value) => <span className="text-xs text-slate-600 dark:text-slate-400">{value}</span>} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Recent data */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="card">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="font-semibold text-slate-900 dark:text-slate-100">Dernières séances</h3>
            <Link to="/seances" className="flex items-center gap-1 text-xs text-primary-600 hover:underline dark:text-primary-400">
              Voir tout <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
          {seancesQ.isLoading ? <SkeletonList /> : latestSeances.length === 0 ? (
            <p className="text-sm text-slate-500">Aucune séance</p>
          ) : (
            <div className="space-y-2">
              {latestSeances.map((s) => (
                <div key={s.id} className="flex items-center justify-between rounded-lg border border-slate-100 p-3 dark:border-slate-700">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-slate-900 dark:text-slate-100">{s.moduleNom}</p>
                    <p className="truncate text-xs text-slate-500">{s.professeurNom}</p>
                  </div>
                  <span className={s.active ? 'badge-success' : 'badge-neutral'}>
                    {s.active ? 'Active' : 'Inactive'}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="card">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="font-semibold text-slate-900 dark:text-slate-100">Dernières absences</h3>
            <Link to="/absences" className="flex items-center gap-1 text-xs text-primary-600 hover:underline dark:text-primary-400">
              Voir tout <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
          {absencesQ.isLoading ? <SkeletonList /> : latestAbsences.length === 0 ? (
            <p className="text-sm text-slate-500">Aucune absence</p>
          ) : (
            <div className="space-y-2">
              {latestAbsences.map((a) => (
                <div key={a.id} className="flex items-center justify-between rounded-lg border border-slate-100 p-3 dark:border-slate-700">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-slate-900 dark:text-slate-100">
                      {a.etudiantPrenom} {a.etudiantNom}
                    </p>
                    <p className="truncate text-xs text-slate-500">{a.moduleNom}</p>
                  </div>
                  <StatusBadgeSmall statut={a.statut} />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Quick actions */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Link to="/attendance" className="card-hover flex items-center gap-4">
          <div className="rounded-xl bg-primary-50 p-3 text-primary-600 dark:bg-primary-900/30 dark:text-primary-400">
            <Scan className="h-5 w-5" />
          </div>
          <div>
            <p className="font-semibold text-slate-900 dark:text-slate-100">Scan IA fichier</p>
            <p className="text-xs text-slate-500">Individuel ou photo de classe</p>
          </div>
        </Link>
        <Link to="/attendance/camera" className="card-hover flex items-center gap-4">
          <div className="rounded-xl bg-violet-50 p-3 text-violet-600 dark:bg-violet-900/30 dark:text-violet-400">
            <Camera className="h-5 w-5" />
          </div>
          <div>
            <p className="font-semibold text-slate-900 dark:text-slate-100">Scan caméra live</p>
            <p className="text-xs text-slate-500">Webcam temps réel</p>
          </div>
        </Link>
        <Link to="/management" className="card-hover flex items-center gap-4">
          <div className="rounded-xl bg-emerald-50 p-3 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400">
            <Building2 className="h-5 w-5" />
          </div>
          <div>
            <p className="font-semibold text-slate-900 dark:text-slate-100">Gestion universitaire</p>
            <p className="text-xs text-slate-500">Étudiants, profs, filières</p>
          </div>
        </Link>
      </div>
    </div>
  );
}

// ─── Professor Dashboard ──────────────────────────────────────────────────────

function ProfessorDashboard() {
  const { user } = useAuth();
  const seancesQ = useSeances(0, 10);
  const absencesQ = useAbsences(0, 5);
  const aiQ = useAiHealth();

  const seances = seancesQ.data?.content ?? [];
  const activeSeances = seances.filter((s) => s.active);
  const recentAbsences = absencesQ.data?.content ?? [];
  const aiUp = aiQ.data?.status === 'UP';

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="page-title">Bonjour, {user?.prenom} 👋</h2>
          <p className="page-subtitle">Votre espace professeur FSTracker</p>
        </div>
        <div className="flex gap-2">
          <Link to="/attendance/camera" className="btn-secondary">
            <Camera className="h-4 w-4" />
            Caméra live
          </Link>
          <Link to="/attendance" className="btn-primary">
            <Scan className="h-4 w-4" />
            Scan IA
          </Link>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Séances actives" value={activeSeances.length}
          icon={<CalendarDays className="h-5 w-5" />} color="success" linkTo="/seances" loading={seancesQ.isLoading} />
        <StatCard label="Total séances" value={seancesQ.data?.totalElements ?? 0}
          icon={<BookOpen className="h-5 w-5" />} color="primary" linkTo="/seances" loading={seancesQ.isLoading} />
        <div className={`card flex items-start gap-4 ${!aiUp && !aiQ.isLoading ? 'border-amber-200 bg-amber-50 dark:border-amber-800/50 dark:bg-amber-900/10' : ''}`}>
          <div className={`rounded-xl p-3 ${
            aiQ.isLoading ? 'bg-slate-100 text-slate-400 dark:bg-slate-700'
            : aiUp ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400'
            : 'bg-amber-100 text-amber-600 dark:bg-amber-900/30 dark:text-amber-400'
          }`}>
            {aiUp ? <CheckCircle2 className="h-5 w-5" /> : <XCircle className="h-5 w-5" />}
          </div>
          <div>
            <p className="text-sm text-slate-500 dark:text-slate-400">Service IA</p>
            <p className={`mt-0.5 font-bold ${aiUp ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-600 dark:text-amber-400'}`}>
              {aiQ.isLoading ? '…' : aiUp ? 'En ligne' : 'Hors ligne'}
            </p>
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="card">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="font-semibold text-slate-900 dark:text-slate-100">Séances récentes</h3>
            <Link to="/seances" className="text-xs text-primary-600 hover:underline dark:text-primary-400">Voir tout →</Link>
          </div>
          {seancesQ.isLoading ? <SkeletonList /> : seances.length === 0 ? (
            <p className="text-sm text-slate-500">Aucune séance</p>
          ) : (
            <div className="space-y-2">
              {seances.slice(0, 5).map((s) => (
                <div key={s.id} className="flex items-center justify-between rounded-lg border border-slate-100 p-3 dark:border-slate-700">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-slate-900 dark:text-slate-100">{s.moduleNom}</p>
                    <p className="text-xs text-slate-500">
                      {new Date(s.dateDebut).toLocaleDateString('fr-FR')} · {s.salleNom}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={s.active ? 'badge-success' : 'badge-neutral'}>{s.active ? 'Active' : 'Inactive'}</span>
                    {s.active && (
                      <Link to={`/attendance/status?seance=${s.id}`} className="text-xs text-primary-600 hover:underline dark:text-primary-400">
                        Statut
                      </Link>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="card">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="font-semibold text-slate-900 dark:text-slate-100">Absences récentes</h3>
            <Link to="/absences" className="text-xs text-primary-600 hover:underline dark:text-primary-400">Voir tout →</Link>
          </div>
          {absencesQ.isLoading ? <SkeletonList /> : recentAbsences.length === 0 ? (
            <p className="text-sm text-slate-500">Aucune absence</p>
          ) : (
            <div className="space-y-2">
              {recentAbsences.map((a) => (
                <div key={a.id} className="flex items-center justify-between rounded-lg border border-slate-100 p-3 dark:border-slate-700">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-slate-900 dark:text-slate-100">
                      {a.etudiantPrenom} {a.etudiantNom}
                    </p>
                    <p className="text-xs text-slate-500">{a.moduleNom}</p>
                  </div>
                  <StatusBadgeSmall statut={a.statut} />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── Student Dashboard ────────────────────────────────────────────────────────

function StudentDashboard() {
  const { user } = useAuth();
  const absencesQ = useAbsencesByEtudiant(user?.id);

  const absences = absencesQ.data ?? [];
  const total = absences.length;
  const presents = absences.filter((a) => a.statut === 'PRESENT').length;
  const absents = absences.filter((a) => a.statut === 'ABSENT').length;
  const justifies = absences.filter((a) => a.statut === 'JUSTIFIE').length;
  const tauxPresence = total > 0 ? Math.round((presents / total) * 100) : 0;

  return (
    <div className="space-y-8">
      <div>
        <h2 className="page-title">Bonjour, {user?.prenom} 👋</h2>
        <p className="page-subtitle">Suivez votre assiduité et vos justifications</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Taux de présence" value={`${tauxPresence}%`}
          icon={<TrendingUp className="h-5 w-5" />}
          color={tauxPresence >= 75 ? 'success' : tauxPresence >= 50 ? 'warning' : 'danger'}
          loading={absencesQ.isLoading} />
        <StatCard label="Présences" value={presents} icon={<CheckCircle2 className="h-5 w-5" />}
          color="success" loading={absencesQ.isLoading} />
        <StatCard label="Absences" value={absents} icon={<XCircle className="h-5 w-5" />}
          color="danger" loading={absencesQ.isLoading} />
        <StatCard label="Justifiées" value={justifies} icon={<UserCheck className="h-5 w-5" />}
          color="warning" loading={absencesQ.isLoading} />
      </div>

      <div className="card">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="font-semibold text-slate-900 dark:text-slate-100">Taux de présence global</h3>
          <span className={`font-bold ${
            tauxPresence >= 75 ? 'text-emerald-600 dark:text-emerald-400'
            : tauxPresence >= 50 ? 'text-amber-600 dark:text-amber-400'
            : 'text-red-600 dark:text-red-400'}`}>
            {tauxPresence}%
          </span>
        </div>
        <div className="h-3 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
          <div
            className={`h-full rounded-full transition-all duration-700 ${
              tauxPresence >= 75 ? 'bg-emerald-500' : tauxPresence >= 50 ? 'bg-amber-500' : 'bg-red-500'
            }`}
            style={{ width: `${tauxPresence}%` }}
          />
        </div>
        <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
          {presents} présences sur {total} séances enregistrées
        </p>
        {tauxPresence < 75 && total > 0 && (
          <div className="mt-3 flex items-center gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-700 dark:border-amber-800/50 dark:bg-amber-900/20 dark:text-amber-400">
            <AlertCircle className="h-3.5 w-3.5 shrink-0" />
            Attention : votre taux de présence est en dessous du seuil recommandé (75%)
          </div>
        )}
      </div>

      <div className="card">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="font-semibold text-slate-900 dark:text-slate-100">Historique récent</h3>
          <Link to="/absences" className="text-xs text-primary-600 hover:underline dark:text-primary-400">Voir tout →</Link>
        </div>
        {absencesQ.isLoading ? <SkeletonList count={4} /> : absences.length === 0 ? (
          <p className="text-sm text-slate-500">Aucun enregistrement</p>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-700">
            {absences.slice(0, 8).map((a) => (
              <div key={a.id} className="flex items-center justify-between py-3">
                <div className="min-w-0">
                  <p className="text-sm font-medium text-slate-900 dark:text-slate-100">{a.moduleNom}</p>
                  <p className="text-xs text-slate-500">
                    {a.filiereNom} · {new Date(a.dateSeance).toLocaleDateString('fr-FR', { dateStyle: 'medium' })}
                  </p>
                </div>
                <StatusBadgeSmall statut={a.statut} />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Main export ──────────────────────────────────────────────────────────────

export function DashboardPage() {
  const { hasRole } = useAuth();

  if (hasRole('ADMIN')) return <AdminDashboard />;
  if (hasRole('PROFESSEUR')) return <ProfessorDashboard />;
  return <StudentDashboard />;
}
