import { useState } from 'react';
import { Search, Filter, FileText, Trash2, X, UserCheck, Download } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import {
  useAbsences,
  useAbsencesByEtudiant,
  useJustifierAbsence,
  useDeleteAbsence,
} from '../hooks/useAbsences';
import { ApiError } from '../api/client';
import type { Absence, StatutAbsence } from '../types';

// ─── Status badge ─────────────────────────────────────────────────────────────

function StatusBadge({ statut }: { statut: StatutAbsence }) {
  if (statut === 'PRESENT') return <span className="badge-success">Présent</span>;
  if (statut === 'JUSTIFIE') return <span className="badge-warning">Justifié</span>;
  return <span className="badge-danger">Absent</span>;
}

// ─── Justification modal ──────────────────────────────────────────────────────

function JustifyModal({
  absence,
  onClose,
}: {
  absence: Absence;
  onClose: () => void;
}) {
  const [text, setText] = useState(absence.justification ?? '');
  const [error, setError] = useState<string | null>(null);
  const mut = useJustifierAbsence();

  async function handleSubmit(e: { preventDefault(): void }) {
    e.preventDefault();
    setError(null);
    try {
      await mut.mutateAsync({ id: absence.id, justification: text });
      onClose();
    } catch (err) {
      setError(err instanceof ApiError ? err.details.join(' ') || err.message : 'Erreur');
    }
  }

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
              Justifier l'absence
            </h3>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              {absence.etudiantPrenom} {absence.etudiantNom} · {absence.moduleNom}
            </p>
          </div>
          <button type="button" className="btn-icon" onClick={onClose}>
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700 dark:border-red-800/50 dark:bg-red-900/20 dark:text-red-400">
              {error}
            </div>
          )}
          <div>
            <label className="label">Motif de justification</label>
            <textarea
              className="input min-h-[100px] resize-y"
              placeholder="Certificat médical, motif exceptionnel…"
              value={text}
              onChange={(e) => setText(e.target.value)}
              required
            />
          </div>
          <div className="flex gap-3">
            <button type="button" className="btn-secondary flex-1" onClick={onClose}>
              Annuler
            </button>
            <button type="submit" className="btn-primary flex-1" disabled={mut.isPending}>
              {mut.isPending ? 'Enregistrement…' : 'Justifier'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ─── Delete confirm ───────────────────────────────────────────────────────────

function ConfirmDelete({
  absence,
  onConfirm,
  onCancel,
  loading,
}: {
  absence: Absence;
  onConfirm: () => void;
  onCancel: () => void;
  loading?: boolean;
}) {
  return (
    <div className="modal-overlay">
      <div className="modal-content max-w-sm">
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-100 dark:bg-red-900/30">
          <Trash2 className="h-5 w-5 text-red-600 dark:text-red-400" />
        </div>
        <h3 className="mt-4 text-lg font-semibold text-slate-900 dark:text-slate-100">
          Supprimer cette absence
        </h3>
        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
          Supprimer l'absence de{' '}
          <strong>
            {absence.etudiantPrenom} {absence.etudiantNom}
          </strong>{' '}
          pour <strong>{absence.moduleNom}</strong> ? Action irréversible.
        </p>
        <div className="mt-6 flex gap-3">
          <button type="button" className="btn-secondary flex-1" onClick={onCancel} disabled={loading}>
            Annuler
          </button>
          <button type="button" className="btn-danger flex-1" onClick={onConfirm} disabled={loading}>
            {loading ? 'Suppression…' : 'Supprimer'}
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Main page ────────────────────────────────────────────────────────────────

export function AbsencesPage() {
  const { user, hasRole } = useAuth();
  const isStudent = hasRole('ETUDIANT');

  const [page, setPage] = useState(0);
  const [search, setSearch] = useState('');
  const [filterStatut, setFilterStatut] = useState<StatutAbsence | ''>('');
  const [justifying, setJustifying] = useState<Absence | undefined>();
  const [deleting, setDeleting] = useState<Absence | undefined>();

  const allAbsencesQ = useAbsences(page, 20);
  const myAbsencesQ = useAbsencesByEtudiant(isStudent ? user?.id : undefined);
  const deleteMut = useDeleteAbsence();

  const rawAbsences: Absence[] = isStudent
    ? (myAbsencesQ.data ?? [])
    : (allAbsencesQ.data?.content ?? []);

  const isLoading = isStudent ? myAbsencesQ.isLoading : allAbsencesQ.isLoading;

  const totalPages = isStudent ? 1 : (allAbsencesQ.data?.totalPages ?? 1);
  const totalElements = isStudent
    ? rawAbsences.length
    : (allAbsencesQ.data?.totalElements ?? 0);

  const filtered = rawAbsences.filter((a) => {
    const matchSearch =
      !search ||
      `${a.etudiantPrenom} ${a.etudiantNom}`.toLowerCase().includes(search.toLowerCase()) ||
      a.moduleNom.toLowerCase().includes(search.toLowerCase()) ||
      a.filiereNom.toLowerCase().includes(search.toLowerCase());
    const matchStatut = !filterStatut || a.statut === filterStatut;
    return matchSearch && matchStatut;
  });

  const stats = {
    total: rawAbsences.length,
    presents: rawAbsences.filter((a) => a.statut === 'PRESENT').length,
    absents: rawAbsences.filter((a) => a.statut === 'ABSENT').length,
    justifies: rawAbsences.filter((a) => a.statut === 'JUSTIFIE').length,
  };

  function exportCsv() {
    const rows = [
      isStudent
        ? ['Module', 'Filière', 'Date séance', 'Statut', 'Justification']
        : ['Étudiant', 'CNE', 'Module', 'Filière', 'Date séance', 'Statut', 'Justification'],
      ...filtered.map((a) =>
        isStudent
          ? [a.moduleNom, a.filiereNom, a.dateSeance, a.statut, a.justification ?? '']
          : [
              `${a.etudiantPrenom} ${a.etudiantNom}`,
              a.etudiantCne,
              a.moduleNom,
              a.filiereNom,
              a.dateSeance,
              a.statut,
              a.justification ?? '',
            ]
      ),
    ];
    const csv = rows
      .map((r) => r.map((f) => `"${String(f).replace(/"/g, '""')}"`).join(','))
      .join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `absences_${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  }

  async function handleDelete() {
    if (!deleting) return;
    try {
      await deleteMut.mutateAsync(deleting.id);
      setDeleting(undefined);
    } catch {}
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="page-title">{isStudent ? 'Mes absences' : 'Absences'}</h2>
          <p className="page-subtitle">
            {totalElements} enregistrement{totalElements !== 1 ? 's' : ''}
          </p>
        </div>
        <button type="button" className="btn-secondary" onClick={exportCsv} disabled={filtered.length === 0}>
          <Download className="h-4 w-4" />
          Exporter CSV
        </button>
      </div>

      {/* Stats mini-bar */}
      {!isLoading && rawAbsences.length > 0 && (
        <div className="grid grid-cols-3 gap-3">
          <button
            type="button"
            onClick={() => setFilterStatut(filterStatut === 'PRESENT' ? '' : 'PRESENT')}
            className={`rounded-xl border p-3 text-center transition ${
              filterStatut === 'PRESENT'
                ? 'border-emerald-300 bg-emerald-50 dark:border-emerald-700 dark:bg-emerald-900/20'
                : 'border-slate-200 bg-white hover:border-emerald-200 dark:border-slate-700 dark:bg-slate-800'
            }`}
          >
            <p className="text-xl font-bold text-emerald-600 dark:text-emerald-400">{stats.presents}</p>
            <p className="text-xs text-slate-500">Présents</p>
          </button>
          <button
            type="button"
            onClick={() => setFilterStatut(filterStatut === 'ABSENT' ? '' : 'ABSENT')}
            className={`rounded-xl border p-3 text-center transition ${
              filterStatut === 'ABSENT'
                ? 'border-red-300 bg-red-50 dark:border-red-700 dark:bg-red-900/20'
                : 'border-slate-200 bg-white hover:border-red-200 dark:border-slate-700 dark:bg-slate-800'
            }`}
          >
            <p className="text-xl font-bold text-red-600 dark:text-red-400">{stats.absents}</p>
            <p className="text-xs text-slate-500">Absents</p>
          </button>
          <button
            type="button"
            onClick={() => setFilterStatut(filterStatut === 'JUSTIFIE' ? '' : 'JUSTIFIE')}
            className={`rounded-xl border p-3 text-center transition ${
              filterStatut === 'JUSTIFIE'
                ? 'border-amber-300 bg-amber-50 dark:border-amber-700 dark:bg-amber-900/20'
                : 'border-slate-200 bg-white hover:border-amber-200 dark:border-slate-700 dark:bg-slate-800'
            }`}
          >
            <p className="text-xl font-bold text-amber-600 dark:text-amber-400">{stats.justifies}</p>
            <p className="text-xs text-slate-500">Justifiés</p>
          </button>
        </div>
      )}

      {/* Filters */}
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            className="input pl-9"
            placeholder={isStudent ? 'Rechercher module…' : 'Rechercher étudiant, module…'}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="relative">
          <Filter className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <select
            className="input w-full pl-9 sm:w-44"
            value={filterStatut}
            onChange={(e) => setFilterStatut(e.target.value as StatutAbsence | '')}
          >
            <option value="">Tous les statuts</option>
            <option value="PRESENT">Présent</option>
            <option value="ABSENT">Absent</option>
            <option value="JUSTIFIE">Justifié</option>
          </select>
        </div>
      </div>

      {/* Table */}
      {isLoading ? (
        <div className="space-y-3">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="h-14 animate-pulse rounded-xl bg-slate-100 dark:bg-slate-800" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="card flex flex-col items-center justify-center py-16 text-center">
          <UserCheck className="mb-3 h-10 w-10 text-slate-300 dark:text-slate-600" />
          <p className="font-medium text-slate-600 dark:text-slate-400">Aucune absence trouvée</p>
          {(search || filterStatut) && (
            <button
              type="button"
              className="btn-secondary mt-4"
              onClick={() => { setSearch(''); setFilterStatut(''); }}
            >
              Réinitialiser les filtres
            </button>
          )}
        </div>
      ) : (
        <>
          <div className="table-wrapper">
            <table className="table">
              <thead>
                <tr>
                  {!isStudent && <th>Étudiant</th>}
                  <th>Module</th>
                  <th>Filière</th>
                  <th>Date</th>
                  <th>Statut</th>
                  {hasRole('ADMIN', 'PROFESSEUR') && <th>Actions</th>}
                </tr>
              </thead>
              <tbody>
                {filtered.map((a) => (
                  <tr key={a.id}>
                    {!isStudent && (
                      <td>
                        <div>
                          <p className="font-medium text-slate-900 dark:text-slate-100">
                            {a.etudiantPrenom} {a.etudiantNom}
                          </p>
                          <p className="text-xs text-slate-500">{a.etudiantCne}</p>
                        </div>
                      </td>
                    )}
                    <td className="font-medium text-slate-900 dark:text-slate-100">
                      {a.moduleNom}
                    </td>
                    <td>{a.filiereNom}</td>
                    <td>
                      {new Date(a.dateSeance).toLocaleDateString('fr-FR', {
                        dateStyle: 'medium',
                      })}
                    </td>
                    <td>
                      <div>
                        <StatusBadge statut={a.statut} />
                        {a.justification && (
                          <p className="mt-1 text-xs text-slate-500 italic">
                            {a.justification.slice(0, 40)}
                            {a.justification.length > 40 ? '…' : ''}
                          </p>
                        )}
                      </div>
                    </td>
                    {hasRole('ADMIN', 'PROFESSEUR') && (
                      <td>
                        <div className="flex items-center gap-1">
                          {a.statut === 'ABSENT' && (
                            <button
                              type="button"
                              className="btn-icon"
                              title="Justifier"
                              onClick={() => setJustifying(a)}
                            >
                              <FileText className="h-4 w-4" />
                            </button>
                          )}
                          {hasRole('ADMIN') && (
                            <button
                              type="button"
                              className="btn-icon text-red-500 hover:text-red-700"
                              title="Supprimer"
                              onClick={() => setDeleting(a)}
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          )}
                        </div>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {!isStudent && totalPages > 1 && (
            <div className="flex items-center justify-between text-sm text-slate-600 dark:text-slate-400">
              <span>
                Page {page + 1} sur {totalPages}
              </span>
              <div className="flex gap-2">
                <button
                  type="button"
                  className="btn-secondary px-3 py-1.5 text-xs"
                  onClick={() => setPage((p) => Math.max(0, p - 1))}
                  disabled={page === 0}
                >
                  Précédent
                </button>
                <button
                  type="button"
                  className="btn-secondary px-3 py-1.5 text-xs"
                  onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
                  disabled={page >= totalPages - 1}
                >
                  Suivant
                </button>
              </div>
            </div>
          )}
        </>
      )}

      {/* Modals */}
      {justifying && (
        <JustifyModal absence={justifying} onClose={() => setJustifying(undefined)} />
      )}
      {deleting && (
        <ConfirmDelete
          absence={deleting}
          onConfirm={handleDelete}
          onCancel={() => setDeleting(undefined)}
          loading={deleteMut.isPending}
        />
      )}
    </div>
  );
}
