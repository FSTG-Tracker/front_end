import { useState } from 'react';
import { ChevronLeft, ChevronRight, CalendarDays, Users, BookOpen } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTimetable, useMyTimetable } from '../hooks/useSeances';
import { useProfesseurs, useFilieres } from '../hooks/useUniversity';
import type { Seance } from '../types';

// ─── Time/day helpers ──────────────────────────────────────────────────────────

const START_HOUR = 8;
const END_HOUR = 20;
const SLOT_HEIGHT = 48; // px per 30-min slot

const DAYS_FR = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam'];
const DAYS_FULL_FR = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'];
const MONTHS_FR = ['jan.', 'fév.', 'mar.', 'avr.', 'mai', 'jun.', 'jul.', 'aoû.', 'sep.', 'oct.', 'nov.', 'déc.'];

const TIME_SLOTS = Array.from({ length: (END_HOUR - START_HOUR) * 2 }, (_, i) => {
  const h = START_HOUR + Math.floor(i / 2);
  const m = i % 2 === 0 ? '00' : '30';
  return `${String(h).padStart(2, '0')}:${m}`;
});

function getWeekStart(d: Date): Date {
  const date = new Date(d);
  const day = date.getDay();
  const diff = day === 0 ? -6 : 1 - day;
  date.setDate(date.getDate() + diff);
  date.setHours(0, 0, 0, 0);
  return date;
}

function addDays(d: Date, n: number): Date {
  const r = new Date(d);
  r.setDate(r.getDate() + n);
  return r;
}

function isoDate(d: Date): string {
  return d.toISOString().split('T')[0];
}

function timeToSlot(date: Date): number {
  const h = Math.max(START_HOUR, Math.min(date.getHours(), END_HOUR));
  const m = date.getMinutes();
  return (h - START_HOUR) * 2 + (m >= 30 ? 1 : 0);
}

function dayIndex(date: Date): number {
  const day = date.getDay();
  return day === 0 ? -1 : day - 1; // Mon=0 … Sat=5, Sun=-1
}

function isToday(d: Date): boolean {
  const t = new Date();
  return d.getDate() === t.getDate() && d.getMonth() === t.getMonth() && d.getFullYear() === t.getFullYear();
}

// ─── Color palette ────────────────────────────────────────────────────────────

const COLORS = [
  { bg: 'bg-blue-100 dark:bg-blue-900/50', border: 'border-blue-400 dark:border-blue-500', text: 'text-blue-900 dark:text-blue-100' },
  { bg: 'bg-emerald-100 dark:bg-emerald-900/50', border: 'border-emerald-400 dark:border-emerald-500', text: 'text-emerald-900 dark:text-emerald-100' },
  { bg: 'bg-purple-100 dark:bg-purple-900/50', border: 'border-purple-400 dark:border-purple-500', text: 'text-purple-900 dark:text-purple-100' },
  { bg: 'bg-orange-100 dark:bg-orange-900/50', border: 'border-orange-400 dark:border-orange-500', text: 'text-orange-900 dark:text-orange-100' },
  { bg: 'bg-rose-100 dark:bg-rose-900/50', border: 'border-rose-400 dark:border-rose-500', text: 'text-rose-900 dark:text-rose-100' },
  { bg: 'bg-teal-100 dark:bg-teal-900/50', border: 'border-teal-400 dark:border-teal-500', text: 'text-teal-900 dark:text-teal-100' },
  { bg: 'bg-indigo-100 dark:bg-indigo-900/50', border: 'border-indigo-400 dark:border-indigo-500', text: 'text-indigo-900 dark:text-indigo-100' },
  { bg: 'bg-amber-100 dark:bg-amber-900/50', border: 'border-amber-400 dark:border-amber-500', text: 'text-amber-900 dark:text-amber-100' },
];

function seanceColor(moduleId: number) {
  return COLORS[moduleId % COLORS.length];
}

function formatTime(date: Date): string {
  return `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
}

// ─── Seance block ──────────────────────────────────────────────────────────────

function SeanceBlock({ seance, showProf }: { seance: Seance; showProf: boolean }) {
  const start = new Date(seance.dateDebut);
  const end = new Date(seance.dateFin);
  const slotStart = timeToSlot(start);
  const slotEnd = timeToSlot(end);
  const slots = Math.max(slotEnd - slotStart, 1);
  const color = seanceColor(seance.moduleId);

  return (
    <div
      className={`absolute left-1 right-1 overflow-hidden rounded-md border-l-4 px-2 py-1 shadow-sm transition-opacity hover:opacity-90 ${color.bg} ${color.border} ${color.text}`}
      style={{
        top: slotStart * SLOT_HEIGHT + 1,
        height: slots * SLOT_HEIGHT - 2,
        minHeight: SLOT_HEIGHT - 2,
      }}
    >
      <p className="truncate text-xs font-semibold leading-tight">{seance.moduleNom}</p>
      {slots >= 2 && (
        <>
          <p className="truncate text-xs opacity-80">{seance.salleNom}</p>
          {showProf && seance.professeurNom && (
            <p className="truncate text-xs opacity-70">{seance.professeurNom}</p>
          )}
          <p className="text-xs opacity-60 mt-0.5">
            {formatTime(start)}–{formatTime(end)}
          </p>
        </>
      )}
    </div>
  );
}

// ─── Calendar grid ────────────────────────────────────────────────────────────

function CalendarGrid({
  seances,
  weekStart,
  showProf,
}: {
  seances: Seance[];
  weekStart: Date;
  showProf: boolean;
}) {
  const days = Array.from({ length: 6 }, (_, i) => addDays(weekStart, i));
  const totalHeight = TIME_SLOTS.length * SLOT_HEIGHT;

  return (
    <div className="overflow-auto rounded-xl border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-800">
      {/* Sticky header */}
      <div className="sticky top-0 z-20 flex border-b border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-800">
        <div className="w-14 shrink-0 border-r border-slate-100 py-3 dark:border-slate-700/50" />
        {days.map((day, i) => (
          <div
            key={i}
            className={`flex flex-1 flex-col items-center py-2 text-center text-sm ${
              i < 5 ? 'border-r border-slate-100 dark:border-slate-700/50' : ''
            }`}
          >
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wide">
              {DAYS_FR[i]}
            </span>
            <span
              className={`mt-0.5 flex h-7 w-7 items-center justify-center rounded-full text-sm font-semibold ${
                isToday(day)
                  ? 'bg-primary-600 text-white'
                  : 'text-slate-800 dark:text-slate-200'
              }`}
            >
              {day.getDate()}
            </span>
            <span className="text-xs text-slate-400 dark:text-slate-500">
              {MONTHS_FR[day.getMonth()]}
            </span>
          </div>
        ))}
      </div>

      {/* Grid body */}
      <div className="flex">
        {/* Time labels */}
        <div
          className="relative w-14 shrink-0 border-r border-slate-100 dark:border-slate-700/50"
          style={{ height: totalHeight }}
        >
          {TIME_SLOTS.map((slot, i) =>
            i % 2 === 0 ? (
              <div
                key={slot}
                className="absolute right-2 text-right text-xs text-slate-400 dark:text-slate-500"
                style={{ top: i * SLOT_HEIGHT - 8 }}
              >
                {slot}
              </div>
            ) : null
          )}
        </div>

        {/* Day columns */}
        {days.map((day, dayIdx) => {
          const daySéances = seances.filter((s) => dayIndex(new Date(s.dateDebut)) === dayIdx);

          return (
            <div
              key={dayIdx}
              className={`relative flex-1 ${
                dayIdx < 5 ? 'border-r border-slate-100 dark:border-slate-700/50' : ''
              }`}
              style={{ height: totalHeight }}
            >
              {/* Grid lines */}
              {TIME_SLOTS.map((_, slotIdx) => (
                <div
                  key={slotIdx}
                  className={`pointer-events-none absolute left-0 right-0 ${
                    slotIdx % 2 === 0
                      ? 'border-t border-slate-200 dark:border-slate-700'
                      : 'border-t border-dashed border-slate-100 dark:border-slate-700/40'
                  }`}
                  style={{ top: slotIdx * SLOT_HEIGHT }}
                />
              ))}

              {/* Today highlight */}
              {isToday(day) && (
                <div className="pointer-events-none absolute inset-0 bg-primary-50/30 dark:bg-primary-900/10" />
              )}

              {/* Séance blocks */}
              {daySéances.map((s) => (
                <SeanceBlock key={s.id} seance={s} showProf={showProf} />
              ))}
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export function TimetablePage() {
  const { user, hasRole } = useAuth();
  const isAdmin = hasRole('ADMIN');

  const [weekStart, setWeekStart] = useState(() => getWeekStart(new Date()));
  const weekEnd = addDays(weekStart, 5);
  const fromStr = isoDate(weekStart);
  const toStr = isoDate(weekEnd);

  // Admin-only filters
  const [filterType, setFilterType] = useState<'professor' | 'filiere'>('professor');
  const [selectedProfId, setSelectedProfId] = useState<number | null>(null);
  const [selectedFiliereId, setSelectedFiliereId] = useState<number | null>(null);

  const professeursQ = useProfesseurs(0, 200);
  const filieresQ = useFilieres(0, 100);

  // Data fetch — admin uses filtered endpoint, others use /me
  const adminQ = useTimetable(
    isAdmin ? fromStr : null,
    isAdmin ? toStr : null,
    isAdmin && filterType === 'professor' ? selectedProfId : null,
    isAdmin && filterType === 'filiere' ? selectedFiliereId : null
  );
  const meQ = useMyTimetable(!isAdmin ? fromStr : null, !isAdmin ? toStr : null);

  const seances: Seance[] = isAdmin ? (adminQ.data ?? []) : (meQ.data ?? []);
  const isLoading = isAdmin ? adminQ.isLoading : meQ.isLoading;

  function prevWeek() { setWeekStart(addDays(weekStart, -7)); }
  function nextWeek() { setWeekStart(addDays(weekStart, 7)); }
  function goToday() { setWeekStart(getWeekStart(new Date())); }

  const weekLabel = `${weekStart.getDate()} ${MONTHS_FR[weekStart.getMonth()]} — ${weekEnd.getDate()} ${MONTHS_FR[weekEnd.getMonth()]} ${weekEnd.getFullYear()}`;

  // Show professor name on blocks only if this is a filière/admin view, not professor view
  const showProf = !(user?.role === 'PROFESSEUR') && !(isAdmin && filterType === 'professor' && selectedProfId);

  // Module legend
  const moduleMap = new Map<number, string>();
  seances.forEach((s) => moduleMap.set(s.moduleId, s.moduleNom));

  return (
    <div className="space-y-5">
      {/* Page header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
            <CalendarDays className="h-6 w-6 text-primary-600" />
            Emploi du temps
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            {user?.role === 'ETUDIANT'
              ? 'Cours de votre filière'
              : user?.role === 'PROFESSEUR'
              ? 'Vos séances programmées'
              : 'Vue calendrier des séances'}
          </p>
        </div>

        {/* Week navigation */}
        <div className="flex items-center gap-2">
          <button type="button" className="btn-secondary py-1.5 px-3 text-sm" onClick={goToday}>
            Aujourd'hui
          </button>
          <div className="flex items-center rounded-lg border border-slate-200 dark:border-slate-700">
            <button
              type="button"
              className="p-1.5 hover:bg-slate-50 dark:hover:bg-slate-700 rounded-l-lg"
              onClick={prevWeek}
            >
              <ChevronLeft className="h-4 w-4 text-slate-600 dark:text-slate-300" />
            </button>
            <span className="px-3 text-sm font-medium text-slate-700 dark:text-slate-300 whitespace-nowrap">
              {weekLabel}
            </span>
            <button
              type="button"
              className="p-1.5 hover:bg-slate-50 dark:hover:bg-slate-700 rounded-r-lg"
              onClick={nextWeek}
            >
              <ChevronRight className="h-4 w-4 text-slate-600 dark:text-slate-300" />
            </button>
          </div>
        </div>
      </div>

      {/* Admin filters */}
      {isAdmin && (
        <div className="card flex flex-wrap items-center gap-4">
          {/* Toggle */}
          <div className="flex rounded-lg border border-slate-200 dark:border-slate-700 overflow-hidden text-sm">
            <button
              type="button"
              onClick={() => setFilterType('professor')}
              className={`flex items-center gap-1.5 px-3 py-2 font-medium transition-colors ${
                filterType === 'professor'
                  ? 'bg-primary-600 text-white'
                  : 'text-slate-600 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-700'
              }`}
            >
              <Users className="h-4 w-4" />
              Par professeur
            </button>
            <button
              type="button"
              onClick={() => setFilterType('filiere')}
              className={`flex items-center gap-1.5 px-3 py-2 font-medium transition-colors ${
                filterType === 'filiere'
                  ? 'bg-primary-600 text-white'
                  : 'text-slate-600 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-700'
              }`}
            >
              <BookOpen className="h-4 w-4" />
              Par filière
            </button>
          </div>

          {filterType === 'professor' ? (
            <select
              className="input max-w-xs"
              value={selectedProfId ?? ''}
              onChange={(e) => setSelectedProfId(e.target.value ? Number(e.target.value) : null)}
            >
              <option value="">— Tous les professeurs —</option>
              {professeursQ.data?.content.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.prenom} {p.nom}
                </option>
              ))}
            </select>
          ) : (
            <select
              className="input max-w-xs"
              value={selectedFiliereId ?? ''}
              onChange={(e) => setSelectedFiliereId(e.target.value ? Number(e.target.value) : null)}
            >
              <option value="">— Toutes les filières —</option>
              {filieresQ.data?.content.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.nom}
                </option>
              ))}
            </select>
          )}

          <span className="text-sm text-slate-500 dark:text-slate-400">
            {seances.length} séance{seances.length !== 1 ? 's' : ''}
          </span>
        </div>
      )}

      {/* Loading state */}
      {isLoading && (
        <div className="flex items-center justify-center py-16">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary-600 border-t-transparent" />
        </div>
      )}

      {/* Empty state */}
      {!isLoading && seances.length === 0 && (
        <div className="card flex flex-col items-center gap-3 py-16 text-center">
          <CalendarDays className="h-12 w-12 text-slate-300 dark:text-slate-600" />
          <p className="text-slate-500 dark:text-slate-400">
            Aucune séance cette semaine
          </p>
        </div>
      )}

      {/* Calendar */}
      {!isLoading && (
        <CalendarGrid seances={seances} weekStart={weekStart} showProf={showProf} />
      )}

      {/* Module legend */}
      {!isLoading && moduleMap.size > 0 && (
        <div className="flex flex-wrap gap-2">
          {Array.from(moduleMap.entries()).map(([id, nom]) => {
            const c = seanceColor(id);
            return (
              <span
                key={id}
                className={`inline-flex items-center gap-1.5 rounded-full border-l-4 px-2 py-0.5 text-xs font-medium ${c.bg} ${c.border} ${c.text}`}
              >
                {nom}
              </span>
            );
          })}
        </div>
      )}
    </div>
  );
}
